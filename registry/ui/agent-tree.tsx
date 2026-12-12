// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentTree：编排代理与子代理的层级树。
 * 每个节点显示模型、任务、状态、成本与耗时；浅蓝圆角正交折线串起层级，
 * 分支可折叠为一行，运行中节点的耗时每秒递增。
 */

import { useLiveNow } from "@/components/ui/live-clock";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Clock, LoaderCircle, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";

export interface AgentTreeStatusMeta {
  label: string;
  /** 徽章底色与文字 */
  chip: string;
  /** 状态圆点 */
  dot: string;
}

export const AGENT_TREE_STATUS_META: Record<AgentTreeStatus, AgentTreeStatusMeta> = {
  running: {
    label: "运行中",
    chip: "bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
  },
  done: {
    label: "已完成",
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  failed: {
    label: "失败",
    chip: "bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    dot: "bg-red-500",
  },
  queued: {
    label: "排队中",
    chip: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground/70",
  },
};

/** 连接线的描边颜色（浅蓝，圆角正交折线） */
export const AGENT_TREE_CONNECTOR_STROKE = "stroke-sky-300 dark:stroke-sky-500/60";

export const AGENT_TREE_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 节点状态 */
export type AgentTreeStatus = "running" | "done" | "failed" | "queued";

/** 一个代理节点；children 表示它启动的子代理 */
export interface AgentTreeNode {
  /** 稳定标识 */
  id: string;
  /** 代理名称 */
  name: string;
  /** 正在执行的任务 */
  task: string;
  /** 层级角色，orchestrator 表示编排者 */
  role?: "orchestrator" | "subagent";
  /** 模型标识，例如「Opus 5.5」 */
  model?: string;
  /** 自定义头像；缺省时使用像素星号装饰 */
  avatar?: ReactNode;
  /** 工具调用数量 */
  tools?: number;
  /** 当前状态 */
  status: AgentTreeStatus;
  /** 自身成本（美元）；分支合计自动汇总 */
  cost?: number;
  /** 开始时间（毫秒时间戳） */
  started?: number;
  /** 结束时间（毫秒时间戳） */
  ended?: number;
  /** 失败原因 */
  error?: string;
  /** 最近一条日志，点击卡片时展开 */
  log?: string;
  /** 子代理 */
  children?: AgentTreeNode[];
}

export interface AgentTreeProps extends Omit<ComponentProps<"section">, "title" | "onSelect"> {
  /** 根节点 */
  root: AgentTreeNode;
  /** 面包屑前缀，默认「Agents」 */
  crumb?: string;
  /** 受控的折叠节点 id 列表 */
  collapsed?: string[];
  /** 非受控的初始折叠节点 id 列表 */
  defaultCollapsed?: string[];
  /** 折叠状态变化时触发 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 点击节点名称时触发 */
  onSelect?: (id: string) => void;
  /** 计算运行中耗时的当前时间；未提供时组件内部每秒递增 */
  now?: number;
  /** 成本格式化，默认美元两位小数 */
  formatCost?: (cost: number) => string;
  /** 面板标题，默认「智能体树」 */
  title?: string;
}
const FAN_HEIGHT = 28;
const FAN_RADIUS = 8;
const FAN_BUS = 15;

const buildFanPath = (x: number, mid: number) => {
  const dx = Math.sign(x - mid);
  // 直落或带两次圆角转弯的正交折线：竖直 -> 横移 -> 竖直落到子卡片顶
  if (Math.abs(x - mid) < 1) return `M ${mid} 0 V ${FAN_HEIGHT}`;
  return `M ${mid} 0 V ${FAN_BUS - FAN_RADIUS} Q ${mid} ${FAN_BUS} ${mid + dx * FAN_RADIUS} ${FAN_BUS} H ${
    x - dx * FAN_RADIUS
  } Q ${x} ${FAN_BUS} ${x} ${FAN_BUS + FAN_RADIUS} V ${FAN_HEIGHT}`;
};

interface FanGeometryData {
  width: number;
  stemX: number;
  centers: number[];
}

/** 在 branch 子树内量取父卡落点与各子列中心，坐标系为扇区容器 */
const measureFan = (svg: SVGSVGElement): FanGeometryData | null => {
  const wrap = svg.closest("[data-agent-tree-fanwrap]");
  const branch = svg.closest("[data-agent-tree-branch]");
  if (!wrap || !branch) return null;
  const row = wrap.querySelector("[data-agent-tree-row]");
  const cardWrap = branch.querySelector(":scope > [data-agent-tree-cardwrap]");
  if (!row || !cardWrap) return null;
  const rowRect = row.getBoundingClientRect();
  if (rowRect.width === 0) return null;
  const cardRect = cardWrap.getBoundingClientRect();
  const centers = Array.from(row.children).map((col) => {
    const rect = col.getBoundingClientRect();
    return rect.left - rowRect.left + rect.width / 2;
  });
  return {
    width: rowRect.width,
    stemX: cardRect.left - rowRect.left + cardRect.width / 2,
    centers,
  };
};

const AgentTreeConnectorFan = ({
  childCount,
  className,
}: {
  childCount: number;
  className?: string;
}) => {
  const ref = useRef<SVGSVGElement>(null);
  const [geometry, setGeometry] = useState<FanGeometryData | null>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const next = measureFan(svg);
      setGeometry((prev) =>
        prev &&
        next &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.stemX - next.stemX) < 0.5 &&
        prev.centers.every((x, index) => Math.abs(x - (next.centers[index] ?? 0)) < 0.5)
          ? prev
          : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    const wrap = svg.closest("[data-agent-tree-fanwrap]");
    const row = wrap?.querySelector("[data-agent-tree-row]");
    if (wrap) observer.observe(wrap);
    if (row) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const width = geometry?.width ?? 0;
  const mid = geometry?.stemX ?? 0;
  const centers = geometry?.centers ?? [];

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width={width > 0 ? width : "100%"}
      height={FAN_HEIGHT}
      className={cn("block overflow-visible", className)}
    >
      {width > 0 && centers.length === childCount && (
        <FanGeometry count={childCount} mid={mid} centers={centers} />
      )}
    </svg>
  );
};

/** 扇形路径与分支点/落点圆节点：宽度量定后一次性画出 */
const FanGeometry = ({
  count,
  mid,
  centers,
}: {
  count: number;
  mid: number;
  centers: number[];
}) => {
  const dotClass = cn("fill-card", AGENT_TREE_CONNECTOR_STROKE);
  const indices = Array.from({ length: count }, (_, index) => index);
  return (
    <>
      {indices.map((index) => (
        <path
          key={index}
          d={buildFanPath(centers[index] ?? 0, mid)}
          fill="none"
          strokeWidth="1.5"
          className={AGENT_TREE_CONNECTOR_STROKE}
        />
      ))}
      {/* 分支点与落点的小圆节点 */}
      <circle cx={mid} cy={3} r="2.5" className={dotClass} strokeWidth="1.5" />
      {indices.map((index) => (
        <circle
          key={index}
          cx={centers[index] ?? 0}
          cy={FAN_HEIGHT - 1.5}
          r="2.5"
          className={dotClass}
          strokeWidth="1.5"
        />
      ))}
    </>
  );
};
const countByStatus = (root: AgentTreeNode): Record<AgentTreeStatus, number> => {
  const counts: Record<AgentTreeStatus, number> = { running: 0, done: 0, failed: 0, queued: 0 };
  const walk = (node: AgentTreeNode) => {
    counts[node.status] += 1;
    (node.children ?? []).forEach(walk);
  };
  walk(root);
  return counts;
};

const CHIP_CLASS =
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium font-mono tabular-nums";

const StatusCountChip = ({ counts }: { counts: Record<AgentTreeStatus, number> }) => (
  <>
    {counts.running > 0 && (
      <span
        className={`${CHIP_CLASS} bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300`}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-sky-500 motion-safe:animate-pulse motion-reduce:animate-none"
        />
        {counts.running} 运行中
      </span>
    )}
    {counts.queued > 0 && (
      <span className={`${CHIP_CLASS} bg-muted text-muted-foreground`}>{counts.queued} 排队中</span>
    )}
    {counts.failed > 0 && (
      <span
        className={`${CHIP_CLASS} bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300`}
      >
        {counts.failed} 失败
      </span>
    )}
    {counts.done > 0 && (
      <span
        className={`${CHIP_CLASS} bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300`}
      >
        {counts.done} 已完成
      </span>
    )}
  </>
);

const HeaderTitle = ({ title, crumb }: { title: string; crumb: string }): ReactNode => (
  <h2 className="m-0 flex min-w-0 items-center gap-1.5 text-sm tracking-tight">
    <TreePixelSparkle className="text-sky-500" />
    <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
    <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground/70">
      /
    </span>
    <span className="truncate font-medium text-foreground">{title}</span>
  </h2>
);

const AgentTreeHeader = ({
  root,
  title,
  crumb,
  formatCost,
}: {
  root: AgentTreeNode;
  title: string;
  crumb: string;
  formatCost: (cost: number) => string;
}) => {
  const counts = countByStatus(root);
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 px-1">
      <HeaderTitle title={title} crumb={crumb} />
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-mono text-muted-foreground tabular-nums">
          {countNodes(root)} 个代理
        </span>
        <StatusCountChip counts={counts} />
        <span className="rounded-full bg-muted px-2 py-0.5 font-medium font-mono text-foreground/80 tabular-nums">
          {formatCost(nodeCost(root))}
        </span>
      </div>
    </header>
  );
};
/** 像素风格的四芒星：用阶梯方块拼出的迷你 sparkle，用作代理头像的默认装饰。 */
const TreePixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    className={cn("shrink-0", className)}
  >
    <path d="M7 0h2v3h3v2h2v2h-2v2h3v2h-2v2h-2v3H7v-3H5v-2H3v-2H0V7h2V5h2V3h3V0z" />
  </svg>
);

const StatusChip = ({ status }: { status: AgentTreeNode["status"] }) => {
  const meta = AGENT_TREE_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
        meta.chip,
      )}
    >
      {status === "running" ? (
        <LoaderCircle
          aria-hidden="true"
          className="size-3 motion-safe:animate-spin motion-reduce:hidden"
          style={{ animationDuration: "2.4s" }}
        />
      ) : status === "done" ? (
        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
      ) : status === "failed" ? (
        <X aria-hidden="true" className="size-3" strokeWidth={3} />
      ) : (
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      )}
      {meta.label}
    </span>
  );
};

/** 头像缺省为珊瑚色像素星号，放在浅底圆角块里 */
const NodeAvatar = ({ node }: { node: AgentTreeNode }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-solid border-border/70 bg-secondary/70 dark:border-white/10"
  >
    {node.avatar ?? <TreePixelSparkle className="text-orange-500" />}
  </span>
);

const NodeName = ({ node, onSelect }: { node: AgentTreeNode; onSelect?: (id: string) => void }) =>
  onSelect ? (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(node.id);
      }}
      className={cn(
        "min-w-0 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-foreground hover:underline",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {node.name}
    </button>
  ) : (
    <span className="min-w-0 truncate text-[13px] font-semibold text-foreground">{node.name}</span>
  );

const LogToggleButton = ({
  name,
  id,
  open,
  onToggle,
}: {
  name: string;
  id: string;
  open: boolean;
  onToggle: (id: string) => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    aria-label={`${name}的最近日志`}
    onClick={() => onToggle(id)}
    className={cn(
      "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_TREE_FOCUS_RING,
    )}
  >
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
        open && "rotate-180",
      )}
    />
  </button>
);

const NodeTitleRow = ({
  node,
  logOpen,
  onSelect,
  onToggleLog,
}: {
  node: AgentTreeNode;
  logOpen: boolean;
  onSelect?: (id: string) => void;
  onToggleLog: (id: string) => void;
}) => (
  <>
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <NodeName node={node} onSelect={onSelect} />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <StatusChip status={node.status} />
        {node.log && (
          <LogToggleButton name={node.name} open={logOpen} onToggle={onToggleLog} id={node.id} />
        )}
      </div>
    </div>
    {node.model && <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{node.model}</p>}
    <p className="m-0 mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {node.task}
    </p>
    {node.error && (
      <p className="m-0 mt-1 text-[11px] leading-relaxed text-red-700 dark:text-red-300">
        {node.error}
      </p>
    )}
  </>
);
interface AgentTreeNodeViewProps {
  node: AgentTreeNode;
  collapsedIds: string[];
  onToggle: (id: string) => void;
  onSelect?: (id: string) => void;
  now?: number;
  formatCost: (cost: number) => string;
  depth?: number;
  expandedLogs: string[];
  onToggleLog: (id: string) => void;
}

const NodeMeta = ({
  node,
  now,
  formatCost,
  childCount,
}: {
  node: AgentTreeNode;
  now?: number;
  formatCost: (cost: number) => string;
  childCount: number;
}) => {
  const elapsed = nodeElapsed(node, now);
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
        <span className="font-medium text-foreground/80">{formatCost(node.cost ?? 0)}</span>
        {elapsed && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" />
              {elapsed}
            </span>
          </>
        )}
      </span>
      {childCount > 0 && (
        <span aria-hidden="true" className="font-mono tabular-nums">
          {childCount}
        </span>
      )}
    </div>
  );
};

const NodeLogCollapse = ({ log, open }: { log: string; open: boolean }) => (
  <div
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <p className="m-0 mt-2 rounded-lg bg-muted/60 px-2 py-1.5 font-mono text-[10px] leading-relaxed text-muted-foreground dark:bg-white/5">
        {log}
      </p>
    </div>
  </div>
);

const NodeFoldRow = ({
  childCount,
  branchCost,
  collapsed,
  onToggle,
  formatCost,
}: {
  childCount: number;
  branchCost: number;
  collapsed: boolean;
  onToggle: () => void;
  formatCost: (cost: number) => string;
}) => (
  <div className="mt-2 flex items-center justify-between gap-2 border-t border-solid border-border/55 pt-2 dark:border-white/8">
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium text-sky-700 transition-colors hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {collapsed ? `+${childCount} 个子代理` : `收起 ${childCount} 个子代理`}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          collapsed && "-rotate-90",
        )}
      />
    </button>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {formatCost(branchCost)}
    </span>
  </div>
);

const CARD_CLASS =
  "min-w-0 rounded-xl border border-solid border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-(--ui-duration-fast) hover:-translate-y-px hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:shadow-none";

interface NodeHeaderProps {
  node: AgentTreeNode;
  logOpen: boolean;
  onSelect?: (id: string) => void;
  onToggleLog: (id: string) => void;
  expandedLogs: string[];
}

/** 头像 + 标题行 + 可折叠日志，点击交互由外层决定 */
const NodeHeader = ({ node, logOpen, onSelect, onToggleLog }: NodeHeaderProps) => (
  <div className="flex items-start gap-2.5">
    <NodeAvatar node={node} />
    <div className="min-w-0 flex-1">
      <NodeTitleRow node={node} logOpen={logOpen} onSelect={onSelect} onToggleLog={onToggleLog} />
      {node.log && <NodeLogCollapse log={node.log} open={logOpen} />}
    </div>
  </div>
);

const NodeChildrenFold = ({
  node,
  collapsed,
  onToggle,
  formatCost,
}: {
  node: AgentTreeNode;
  collapsed: boolean;
  onToggle: (id: string) => void;
  formatCost: (cost: number) => string;
}): ReactNode => {
  const children = node.children ?? [];
  if (children.length === 0) return null;
  return (
    <NodeFoldRow
      childCount={children.length}
      branchCost={nodeCost(node)}
      collapsed={collapsed}
      onToggle={() => onToggle(node.id)}
      formatCost={formatCost}
    />
  );
};

const NodeCard = ({
  node,
  collapsedIds,
  onToggle,
  onSelect,
  now,
  formatCost,
  expandedLogs,
  onToggleLog,
}: AgentTreeNodeViewProps) => {
  const logOpen = expandedLogs.includes(node.id);
  const header = (
    <NodeHeader
      node={node}
      logOpen={logOpen}
      onSelect={onSelect}
      onToggleLog={onToggleLog}
      expandedLogs={expandedLogs}
    />
  );
  const meta = (
    <NodeMeta
      node={node}
      now={now}
      formatCost={formatCost}
      childCount={(node.children ?? []).length}
    />
  );
  const fold = (
    <NodeChildrenFold
      node={node}
      collapsed={collapsedIds.includes(node.id)}
      onToggle={onToggle}
      formatCost={formatCost}
    />
  );

  return <NodeCardFrame node={node} header={header} meta={meta} fold={fold} />;
};

/** 节点卡片外壳：无日志的节点直接排三段；有日志的节点头部与元信息包进可点击展开区 */
const NodeCardFrame = ({
  node,
  header,
  meta,
  fold,
}: {
  node: AgentTreeNode;
  header: ReactNode;
  meta: ReactNode;
  fold: ReactNode;
}) => (
  <article data-slot="agent-tree-node" data-status={node.status} className={CARD_CLASS}>
    {header}
    {meta}
    {fold}
  </article>
);
/**
 * 递归渲染节点卡与子代理分支；折叠的子树保留在 DOM 中但高度归零且不可聚焦，以完成高度过渡动画。
 * 组织图式布局：全链路 w-max + min-w-full 自下而上收缩包裹，列宽随子树内容确定，
 * 树的总宽度成为布局宽度而非溢出，宽于面板时由外层容器统一横向滚动，
 * 折叠动画的 overflow-hidden 因此不会裁剪任何内容。
 */
const AgentTreeNodeBranch = (props: AgentTreeNodeViewProps) => {
  const { node, collapsedIds } = props;
  const children = node.children ?? [];
  const collapsed = collapsedIds.includes(node.id);
  return (
    <div data-agent-tree-branch className="flex w-max min-w-full flex-col items-center">
      <div data-agent-tree-cardwrap className="w-64 shrink-0">
        <NodeCard {...props} />
      </div>
      {children.length > 0 && (
        <div
          className="grid w-full transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
          style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
        >
          <div className="overflow-hidden" inert={collapsed}>
            <div data-agent-tree-fanwrap className="flex w-max min-w-full flex-col items-center">
              <AgentTreeConnectorFan childCount={children.length} />
              <div data-agent-tree-row className="flex items-stretch gap-3">
                {children.map((child) => (
                  <div key={child.id} className="w-max">
                    <AgentTreeNodeBranch {...props} node={child} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
/** 递归汇总节点自身与全部子节点的成本。 */
const nodeCost = (node: AgentTreeNode): number =>
  (node.cost ?? 0) + (node.children ?? []).reduce((sum, child) => sum + nodeCost(child), 0);

/** 统计子树中的节点总数，用于头部「N 个代理」摘要。 */
const countNodes = (node: AgentTreeNode): number =>
  1 + (node.children ?? []).reduce((sum, child) => sum + countNodes(child), 0);

/** 把毫秒时长压缩为 1m 30s / 1h 05m 形式的紧凑文本。 */
const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${String(minutes % 60).padStart(2, "0")}m`;
  }
  return minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, "0")}s` : `${seconds}s`;
};

/** 运行中节点用 now 续算耗时；缺开始时间时返回 null。 */
const nodeElapsed = (node: AgentTreeNode, now?: number): string | null => {
  const end = node.ended ?? now;
  if (node.started === undefined || end === undefined) return null;
  return formatDuration(end - node.started);
};
const hasRunning = (node: AgentTreeNode): boolean =>
  node.status === "running" || (node.children ?? []).some(hasRunning);

const useCollapseState = (
  collapsed: string[] | undefined,
  defaultCollapsed: string[] | undefined,
  onCollapsedChange?: (ids: string[]) => void,
) => {
  const [innerCollapsed, setInnerCollapsed] = useState<string[]>(defaultCollapsed ?? []);
  const collapsedIds = collapsed ?? innerCollapsed;
  const toggle = (id: string) => {
    const next = collapsedIds.includes(id)
      ? collapsedIds.filter((item) => item !== id)
      : [...collapsedIds, id];
    if (collapsed === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };
  return { collapsedIds, toggle };
};

const useLogExpansion = () => {
  const [expandedLogs, setExpandedLogs] = useState<string[]>([]);
  const onToggleLog = (id: string) =>
    setExpandedLogs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  return { expandedLogs, onToggleLog };
};

export const AgentTree = (p: AgentTreeProps) => {
  const {
    root,
    crumb = "Agents",
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    onSelect,
    now,
    formatCost = (cost) => `$${cost.toFixed(2)}`,
    title = "智能体树",
    className,
    ...rest
  } = p;
  const landmarkId = useId();
  const { collapsedIds, toggle } = useCollapseState(collapsed, defaultCollapsed, onCollapsedChange);
  const { expandedLogs, onToggleLog } = useLogExpansion();
  const liveNow = useLiveNow(now === undefined && hasRunning(root));

  return (
    <section
      data-slot="agent-tree"
      aria-label={`${title} ${landmarkId}`}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
        className,
      )}
      {...rest}
    >
      <AgentTreeHeader root={root} title={title} crumb={crumb} formatCost={formatCost} />
      {/* 宽树横向滚动；容器可聚焦以便键盘滚动,右缘渐隐提示右侧还有内容 */}
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动容器支持键盘聚焦
        tabIndex={0}
        className={cn("overflow-x-auto pb-1 [scrollbar-width:thin]", AGENT_TREE_FOCUS_RING)}
      >
        <AgentTreeNodeBranch
          node={root}
          collapsedIds={collapsedIds}
          onToggle={toggle}
          onSelect={onSelect}
          now={now ?? liveNow}
          formatCost={formatCost}
          expandedLogs={expandedLogs}
          onToggleLog={onToggleLog}
        />
      </div>
    </section>
  );
};
