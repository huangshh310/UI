// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentTree：编排代理与子代理的层级树。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、分支折叠、日志展开与实时耗时递增。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { useLiveNow } from "@/components/ui/live-clock";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Clock, LoaderCircle, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export interface AgentTreeStatusStyle {
  /** 徽章底色与文字 */
  chip: string;
  /** 状态圆点 */
  dot: string;
}

export const AGENT_TREE_STATUS_STYLE: Record<AgentTreeStatus, AgentTreeStatusStyle> = {
  running: {
    chip: "bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
  },
  done: {
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  failed: {
    chip: "bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    dot: "bg-red-500",
  },
  queued: {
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
  /** 模型标识 */
  model?: string;
  /** 自定义头像；缺省时使用像素星号装饰 */
  avatar?: ReactNode;
  /** 工具调用数量 */
  tools?: number;
  /** 当前状态 */
  status: AgentTreeStatus;
  /** 自身成本；分支合计自动汇总 */
  cost?: number;
  /** 开始时间（毫秒时间戳） */
  started?: number;
  /** 结束时间（毫秒时间戳） */
  ended?: number;
  /** 失败原因 */
  error?: string;
  /** 最近一条日志，点击日志按钮时展开 */
  log?: string;
  /** 子代理 */
  children?: AgentTreeNode[];
}

/** 组件数据模型：根节点及其子代理树 */
export type AgentTreeData = AgentTreeNode;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTreeLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 默认面包屑前缀 */
  crumb: string;
  /** 头部代理总数文案 */
  agentCount: (count: number) => string;
  /** 运行中状态文案 */
  statusRunning: string;
  /** 已完成状态文案 */
  statusDone: string;
  /** 失败状态文案 */
  statusFailed: string;
  /** 排队中状态文案 */
  statusQueued: string;
  /** 折叠态展开按钮文案 */
  expandChildren: (count: number) => string;
  /** 展开态收起按钮文案 */
  collapseChildren: (count: number) => string;
  /** 日志展开按钮的无障碍名称 */
  recentLog: (name: string) => string;
}

export interface AgentTreeBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children" | "onSelect">, DataStatusProps {
  /** 面板标题，默认读取 labels.title */
  title?: ReactNode;
  /** 面包屑前缀，默认读取 labels.crumb */
  crumb?: ReactNode;
  /** 受控的折叠节点 id 列表 */
  collapsed?: string[];
  /** 非受控的初始折叠节点 id 列表 */
  defaultCollapsed?: string[];
  /** 折叠状态变化时触发 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 受控的已展开日志节点 id 列表 */
  expandedLogs?: string[];
  /** 非受控的初始已展开日志节点 id 列表 */
  defaultExpandedLogs?: string[];
  /** 日志展开状态变化时触发 */
  onExpandedLogsChange?: (ids: string[]) => void;
  /** 点击节点名称时触发；未提供时节点名称渲染为静态文本 */
  onSelect?: (id: string, node: AgentTreeNode) => void;
  /** 计算运行中耗时的当前时间；未提供时组件内部每秒递增 */
  now?: number;
  /** 成本格式化，默认使用本地化两位小数 */
  formatValue?: (cost: number) => string;
  /** 耗时格式化（入参为毫秒） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTreeLabels>;
}

export type AgentTreeProps<TSource = AgentTreeData> = AgentTreeBaseProps &
  DataSourceProps<AgentTreeData, TSource>;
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
      data-slot="agent-tree-connector"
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

const StatusCountChip = ({
  counts,
  labels,
}: {
  counts: Record<AgentTreeStatus, number>;
  labels: AgentTreeLabels;
}) => (
  <>
    {counts.running > 0 && (
      <span
        className={`${CHIP_CLASS} bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300`}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-sky-500 motion-safe:animate-pulse motion-reduce:animate-none"
        />
        {counts.running} {labels.statusRunning}
      </span>
    )}
    {counts.queued > 0 && (
      <span className={`${CHIP_CLASS} bg-muted text-muted-foreground`}>
        {counts.queued} {labels.statusQueued}
      </span>
    )}
    {counts.failed > 0 && (
      <span
        className={`${CHIP_CLASS} bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300`}
      >
        {counts.failed} {labels.statusFailed}
      </span>
    )}
    {counts.done > 0 && (
      <span
        className={`${CHIP_CLASS} bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300`}
      >
        {counts.done} {labels.statusDone}
      </span>
    )}
  </>
);

const HeaderTitle = ({
  titleId,
  title,
  crumb,
}: {
  titleId: string;
  title: ReactNode;
  crumb: ReactNode;
}): ReactNode => (
  <h2 id={titleId} className="m-0 flex min-w-0 items-center gap-1.5 text-sm tracking-tight">
    <TreePixelSparkle className="text-sky-500" />
    <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
    <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground/70">
      /
    </span>
    <span className="truncate font-medium text-foreground">{title}</span>
  </h2>
);

const AgentTreeHeader = ({
  titleId,
  root,
  title,
  crumb,
  formatValue,
  labels,
}: {
  titleId: string;
  root?: AgentTreeNode;
  title: ReactNode;
  crumb: ReactNode;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}) => {
  const counts = root ? countByStatus(root) : null;
  return (
    <header
      data-slot="agent-tree-header"
      className="flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <HeaderTitle titleId={titleId} title={title} crumb={crumb} />
      {root && counts && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono text-muted-foreground tabular-nums">
            {labels.agentCount(countNodes(root))}
          </span>
          <StatusCountChip counts={counts} labels={labels} />
          <span className="rounded-full bg-muted px-2 py-0.5 font-medium font-mono text-foreground/80 tabular-nums">
            {formatValue(nodeCost(root))}
          </span>
        </div>
      )}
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

const StatusChip = ({
  status,
  labels,
}: {
  status: AgentTreeNode["status"];
  labels: AgentTreeLabels;
}) => {
  const style = AGENT_TREE_STATUS_STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
        style.chip,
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
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", style.dot)} />
      )}
      {statusLabel(status, labels)}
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

const NodeName = ({
  node,
  onSelect,
}: {
  node: AgentTreeNode;
  onSelect?: (id: string, node: AgentTreeNode) => void;
}) =>
  onSelect ? (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(node.id, node);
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
  ariaLabel,
  id,
  open,
  onToggle,
}: {
  ariaLabel: string;
  id: string;
  open: boolean;
  onToggle: (id: string) => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    aria-label={ariaLabel}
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
  labels,
  onSelect,
  onToggleLog,
}: {
  node: AgentTreeNode;
  logOpen: boolean;
  labels: AgentTreeLabels;
  onSelect?: (id: string, node: AgentTreeNode) => void;
  onToggleLog: (id: string) => void;
}) => (
  <>
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <NodeName node={node} onSelect={onSelect} />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <StatusChip status={node.status} labels={labels} />
        {node.log && (
          <LogToggleButton
            ariaLabel={labels.recentLog(node.name)}
            open={logOpen}
            onToggle={onToggleLog}
            id={node.id}
          />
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
  onSelect?: (id: string, node: AgentTreeNode) => void;
  now?: number;
  formatValue: (cost: number) => string;
  formatDuration: (ms: number) => string;
  labels: AgentTreeLabels;
  depth?: number;
  expandedLogs: string[];
  onToggleLog: (id: string) => void;
}

const NodeMeta = ({
  node,
  now,
  formatValue,
  formatDuration,
  childCount,
}: {
  node: AgentTreeNode;
  now?: number;
  formatValue: (cost: number) => string;
  formatDuration: (ms: number) => string;
  childCount: number;
}) => {
  const elapsed = nodeElapsed(node, now, formatDuration);
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
        <span className="font-medium text-foreground/80">{formatValue(node.cost ?? 0)}</span>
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
    data-slot="agent-tree-log"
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
  formatValue,
  labels,
}: {
  childCount: number;
  branchCost: number;
  collapsed: boolean;
  onToggle: () => void;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}) => (
  <div
    data-slot="agent-tree-fold"
    className="mt-2 flex items-center justify-between gap-2 border-t border-solid border-border/55 pt-2 dark:border-white/8"
  >
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium text-sky-700 transition-colors hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {collapsed ? labels.expandChildren(childCount) : labels.collapseChildren(childCount)}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          collapsed && "-rotate-90",
        )}
      />
    </button>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {formatValue(branchCost)}
    </span>
  </div>
);

const CARD_CLASS =
  "min-w-0 rounded-xl border border-solid border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-(--ui-duration-fast) hover:-translate-y-px hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:shadow-none";

interface NodeHeaderProps {
  node: AgentTreeNode;
  logOpen: boolean;
  labels: AgentTreeLabels;
  onSelect?: (id: string, node: AgentTreeNode) => void;
  onToggleLog: (id: string) => void;
}

const NodeHeader = ({ node, logOpen, labels, onSelect, onToggleLog }: NodeHeaderProps) => (
  <div className="flex items-start gap-2.5">
    <NodeAvatar node={node} />
    <div className="min-w-0 flex-1">
      <NodeTitleRow
        node={node}
        logOpen={logOpen}
        labels={labels}
        onSelect={onSelect}
        onToggleLog={onToggleLog}
      />
      {node.log && <NodeLogCollapse log={node.log} open={logOpen} />}
    </div>
  </div>
);

const NodeChildrenFold = ({
  node,
  collapsed,
  onToggle,
  formatValue,
  labels,
}: {
  node: AgentTreeNode;
  collapsed: boolean;
  onToggle: (id: string) => void;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}): ReactNode => {
  const children = node.children ?? [];
  if (children.length === 0) return null;
  return (
    <NodeFoldRow
      childCount={children.length}
      branchCost={nodeCost(node)}
      collapsed={collapsed}
      onToggle={() => onToggle(node.id)}
      formatValue={formatValue}
      labels={labels}
    />
  );
};

const NodeCard = ({
  node,
  collapsedIds,
  onToggle,
  onSelect,
  now,
  formatValue,
  formatDuration,
  labels,
  expandedLogs,
  onToggleLog,
}: AgentTreeNodeViewProps) => {
  const logOpen = expandedLogs.includes(node.id);
  return (
    <article data-slot="agent-tree-node" data-status={node.status} className={CARD_CLASS}>
      <NodeHeader
        node={node}
        logOpen={logOpen}
        labels={labels}
        onSelect={onSelect}
        onToggleLog={onToggleLog}
      />
      <NodeMeta
        node={node}
        now={now}
        formatValue={formatValue}
        formatDuration={formatDuration}
        childCount={(node.children ?? []).length}
      />
      <NodeChildrenFold
        node={node}
        collapsed={collapsedIds.includes(node.id)}
        onToggle={onToggle}
        formatValue={formatValue}
        labels={labels}
      />
    </article>
  );
};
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
    <div
      data-slot="agent-tree-branch"
      data-agent-tree-branch
      className="flex w-max min-w-full flex-col items-center"
    >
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
const DEFAULT_AGENT_TREE_LABELS: AgentTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无代理数据",
  title: "智能体树",
  crumb: "Agents",
  agentCount: (count) => `${count} 个代理`,
  statusRunning: "运行中",
  statusDone: "已完成",
  statusFailed: "失败",
  statusQueued: "排队中",
  expandChildren: (count) => `+${count} 个子代理`,
  collapseChildren: (count) => `收起 ${count} 个子代理`,
  recentLog: (name) => `${name}的最近日志`,
};

const statusLabel = (status: AgentTreeStatus, labels: AgentTreeLabels): string => {
  if (status === "running") return labels.statusRunning;
  if (status === "done") return labels.statusDone;
  if (status === "failed") return labels.statusFailed;
  return labels.statusQueued;
};

/** 默认成本格式化：不写死地区，保留两位小数 */
const defaultFormatCost = (cost: number): string =>
  `$${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cost)}`;

/** 递归汇总节点自身与全部子节点的成本。 */
const nodeCost = (node: AgentTreeNode): number =>
  (node.cost ?? 0) + (node.children ?? []).reduce((sum, child) => sum + nodeCost(child), 0);

/** 统计子树中的节点总数，用于头部代理数量摘要。 */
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
const nodeElapsed = (
  node: AgentTreeNode,
  now?: number,
  format: (ms: number) => string = formatDuration,
): string | null => {
  const end = node.ended ?? now;
  if (node.started === undefined || end === undefined) return null;
  return format(end - node.started);
};
function nativeSectionProps<TSource>(props: AgentTreeProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    crumb: _crumb,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    expandedLogs: _expandedLogs,
    defaultExpandedLogs: _defaultExpandedLogs,
    onExpandedLogsChange: _onExpandedLogsChange,
    onSelect: _onSelect,
    now: _now,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const hasRunning = (node: AgentTreeNode): boolean =>
  node.status === "running" || (node.children ?? []).some(hasRunning);

function useIdToggleList(
  value: string[] | undefined,
  defaultValue: string[] | undefined,
  onChange?: (ids: string[]) => void,
) {
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const ids = value ?? inner;
  const toggle = (id: string) => {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [ids, toggle] as const;
}

function useAgentTreeState<TSource>(props: AgentTreeProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data);
  const settled = status === "success" ? data : undefined;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_TREE_LABELS, ...props.labels }), [props.labels]);
  const [collapsedIds, toggleCollapse] = useIdToggleList(
    props.collapsed,
    props.defaultCollapsed,
    props.onCollapsedChange,
  );
  const [expandedLogs, toggleLog] = useIdToggleList(
    props.expandedLogs,
    props.defaultExpandedLogs,
    props.onExpandedLogsChange,
  );
  const liveNow = useLiveNow(props.now === undefined && Boolean(settled && hasRunning(settled)));
  return {
    status,
    settled,
    labels,
    collapsedIds,
    toggleCollapse,
    expandedLogs,
    toggleLog,
    now: props.now ?? liveNow,
    formatCost: props.formatValue ?? defaultFormatCost,
    formatTime: props.formatDuration ?? formatDuration,
  };
}

function AgentTreeViewport({
  state,
  onSelect,
}: {
  state: ReturnType<typeof useAgentTreeState>;
  onSelect?: AgentTreeProps["onSelect"];
}) {
  if (!state.settled) return null;
  return (
    <div
      data-slot="agent-tree-viewport"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动容器支持键盘聚焦
      tabIndex={0}
      className={cn("overflow-x-auto pb-1 [scrollbar-width:thin]", AGENT_TREE_FOCUS_RING)}
    >
      <AgentTreeNodeBranch
        node={state.settled}
        collapsedIds={state.collapsedIds}
        onToggle={state.toggleCollapse}
        onSelect={onSelect}
        now={state.now}
        formatValue={state.formatCost}
        formatDuration={state.formatTime}
        labels={state.labels}
        expandedLogs={state.expandedLogs}
        onToggleLog={state.toggleLog}
      />
    </div>
  );
}

export function AgentTree<TSource = AgentTreeData>(props: AgentTreeProps<TSource>) {
  const s = useAgentTreeState(props);
  const titleId = useId();

  return (
    <article
      data-slot="agent-tree"
      data-status={s.status}
      aria-labelledby={titleId}
      aria-busy={s.status === "loading" || undefined}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <AgentTreeHeader
        titleId={titleId}
        root={s.settled}
        title={props.title ?? s.labels.title}
        crumb={props.crumb ?? s.labels.crumb}
        formatValue={s.formatCost}
        labels={s.labels}
      />
      <DataState
        status={s.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
      >
        <AgentTreeViewport state={s} onSelect={props.onSelect} />
      </DataState>
    </article>
  );
}
