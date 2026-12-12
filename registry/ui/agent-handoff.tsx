// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentHandoff：任务像接力一样在多个代理之间传递。
 * 代理卡片排成接力链，之间用平滑曲线连接；线上流动光点表示任务传递，
 * 每个交接点列出随交接传递（绿）与途中丢失（红）的上下文条目。
 */

import { cn } from "@/lib/utils";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  GitBranch,
  Link2,
  PackageMinus,
  PackageOpen,
  RotateCcw,
  StickyNote,
  UserPlus,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const AGENT_HANDOFF_STATUS_META: Record<
  AgentHandoffStatus,
  { label: string; chip: string; dot: string }
> = {
  idle: {
    label: "空闲",
    chip: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  working: {
    label: "工作中",
    chip: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
    dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
  },
  done: {
    label: "已完成",
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
};

/** 代理图标底色的语义映射（tailwind 50/100 pastel 系） */
export const AGENT_HANDOFF_TONE_META: Record<AgentHandoffTone, string> = {
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  sky: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200",
  emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
  rose: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
};

export const AGENT_HANDOFF_KIND_META: Record<
  AgentHandoffItemKind,
  { label: string; chip: string }
> = {
  file: { label: "文件", chip: "bg-sky-500/10 text-sky-800 dark:bg-sky-500/14 dark:text-sky-200" },
  source: {
    label: "来源",
    chip: "bg-violet-500/10 text-violet-800 dark:bg-violet-500/14 dark:text-violet-200",
  },
  fact: {
    label: "事实",
    chip: "bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/14 dark:text-emerald-200",
  },
  decision: {
    label: "决策",
    chip: "bg-amber-500/12 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  },
  note: { label: "笔记", chip: "bg-muted text-muted-foreground" },
};

export const AGENT_HANDOFF_CONNECTOR = "bg-sky-400/55 dark:bg-sky-400/45";

export const AGENT_HANDOFF_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 代理状态 */
export type AgentHandoffStatus = "idle" | "working" | "done";

/** 代理卡片图标的语义色调 */
export type AgentHandoffTone = "amber" | "sky" | "violet" | "emerald" | "rose";

/** 交接条目类型 */
export type AgentHandoffItemKind = "file" | "source" | "fact" | "decision" | "note";

/** 参与接力的代理 */
export interface AgentHandoffAgent {
  /** 稳定标识 */
  id: string;
  /** 名称 */
  name: string;
  /** 模型标识 */
  model?: string;
  /** 成本（美元） */
  cost?: number;
  /** 本环节耗时（秒），以 tabular-nums 展示 */
  duration?: number;
  /** lucide 图标名（如 "Search"）；缺省用代理名首字母 */
  icon?: string;
  /** 图标底色色调，默认 amber */
  tone?: AgentHandoffTone;
  /** 当前是否在工作 */
  status: AgentHandoffStatus;
  /** 职责描述 */
  description: string;
  /** 当前任务；空表示等待分配 */
  task?: string;
}

/** 一次交接中的条目 */
export interface AgentHandoffItem {
  /** 稳定标识 */
  id: string;
  /** 条目内容 */
  label: string;
  /** 类型，默认 note */
  kind?: AgentHandoffItemKind;
  /** 补充说明 */
  detail?: string;
  /** 是否在交接中丢失 */
  lost?: boolean;
}

/** 相邻两个代理之间的一次交接 */
export interface AgentHandoffGroup {
  /** 稳定标识 */
  id: string;
  /** 交出方代理 id */
  from: string;
  /** 接收方代理 id */
  to: string;
  /** 交接条目 */
  items: AgentHandoffItem[];
}

export interface AgentHandoffProps extends Omit<ComponentProps<"section">, "title"> {
  /** 按接力顺序排列的代理 */
  agents: AgentHandoffAgent[];
  /** 交接记录，按 from → to 关联代理 */
  handoffs: AgentHandoffGroup[];
  /** 给空闲代理分配任务时触发 */
  onAssign?: (agentId: string) => void;
  /** 恢复丢失条目时触发 */
  onRestore?: (itemId: string) => void;
  /** 面板标题，默认「代理接力」 */
  title?: string;
}
const formatDuration = (seconds: number) =>
  seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`
    : `${seconds.toFixed(1)}s`;

const AgentIdentity = ({ agent }: { agent: AgentHandoffAgent }) => (
  <div className="flex items-start gap-2.5">
    <AgentToneBadge agent={agent} />
    <div className="min-w-0 flex-1">
      <p className="m-0 min-w-0 truncate text-xs font-semibold text-foreground">{agent.name}</p>
      {agent.model && (
        <p className="m-0 mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
          {agent.model}
        </p>
      )}
    </div>
    <div className="flex shrink-0 flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        {agent.cost !== undefined && (
          <span className="font-mono text-[11px] font-medium text-foreground/80 tabular-nums">
            ${agent.cost.toFixed(2)}
          </span>
        )}
        <StatusPill status={agent.status} />
      </div>
      {agent.duration !== undefined && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {formatDuration(agent.duration)}
        </span>
      )}
    </div>
  </div>
);

const AgentTaskFooter = ({
  agent,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  onAssign?: (id: string) => void;
}) => (
  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-muted/55 px-2.5 py-1.5 dark:bg-white/[0.04]">
    <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px]">
      {agent.task ? (
        <>
          <span className="truncate font-medium text-foreground">{agent.task}</span>
          {agent.status === "working" && (
            <span className="shrink-0 text-muted-foreground">进行中…</span>
          )}
        </>
      ) : (
        <span className="truncate text-muted-foreground">等待分配任务</span>
      )}
    </span>
    {agent.status === "idle" && !agent.task && onAssign && (
      <button
        type="button"
        onClick={() => onAssign(agent.id)}
        className={cn(
          "inline-flex h-5 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-solid border-border/80 bg-card px-1.5 text-[10px] font-medium text-foreground transition-colors hover:bg-accent dark:border-white/12",
          AGENT_HANDOFF_FOCUS_RING,
        )}
      >
        <UserPlus aria-hidden="true" className="size-3" />
        分配任务
      </button>
    )}
  </div>
);

const AgentCard = ({
  agent,
  highlighted,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  highlighted?: boolean;
  onAssign?: (id: string) => void;
}) => (
  <article
    data-slot="agent-handoff-agent"
    data-agent={agent.id}
    data-status={agent.status}
    data-highlighted={highlighted || undefined}
    className={cn(
      "flex min-w-0 flex-col rounded-xl border border-solid bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none dark:shadow-[0_8px_20px_-16px_rgba(0,0,0,0.7)]",
      highlighted
        ? "border-sky-500/60 shadow-[0_0_0_3px_rgba(56,189,248,0.12)] dark:border-sky-400/60"
        : "border-border/75 dark:border-white/10",
    )}
  >
    <AgentIdentity agent={agent} />
    <p className="m-0 mt-2 text-[11px] leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <AgentTaskFooter agent={agent} onAssign={onAssign} />
  </article>
);
const HandoffAgentChain = ({
  agents,
  highlightedAgents,
  onAssign,
}: {
  agents: AgentHandoffAgent[];
  highlightedAgents: Set<string> | null;
  onAssign?: (id: string) => void;
}) => (
  <div className="relative z-10 grid grid-cols-1 gap-3 @2xl:grid-flow-col @2xl:auto-cols-fr">
    {agents.map((agent) => (
      <div key={agent.id} data-handoff-agent={agent.id} className="min-w-0">
        <AgentCard
          agent={agent}
          highlighted={highlightedAgents?.has(agent.id)}
          onAssign={onAssign}
        />
      </div>
    ))}
  </div>
);

const LegGridItem = ({
  group,
  fromAgent,
  toAgent,
  hovered,
  onHover,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  hovered: boolean;
  onHover: (legId: string | null) => void;
  onRestore?: (id: string) => void;
}) => (
  <div
    data-handoff-leg={group.id}
    data-handoff-from={group.from}
    data-handoff-to={group.to}
    className="min-w-0"
    onMouseEnter={() => onHover(group.id)}
    onMouseLeave={() => onHover(null)}
  >
    <HandoffCard
      group={group}
      fromAgent={fromAgent}
      toAgent={toAgent}
      highlighted={hovered}
      onRestore={onRestore}
    />
  </div>
);

const HandoffLegGrid = ({
  handoffs,
  agentById,
  hoveredLeg,
  onHover,
  onRestore,
}: {
  handoffs: AgentHandoffGroup[];
  agentById: Map<string, AgentHandoffAgent>;
  hoveredLeg: string | null;
  onHover: (legId: string | null) => void;
  onRestore?: (id: string) => void;
}) => {
  const columns = handoffs.length <= 1 ? "grid-cols-1" : "grid-cols-1 @3xl:grid-cols-2";
  return (
    <div className={cn("relative z-10 grid gap-3", columns)}>
      {handoffs.map((group) => {
        const fromAgent = agentById.get(group.from);
        const toAgent = agentById.get(group.to);
        if (!fromAgent || !toAgent) return null;
        return (
          <LegGridItem
            key={group.id}
            group={group}
            fromAgent={fromAgent}
            toAgent={toAgent}
            hovered={hoveredLeg === group.id}
            onHover={onHover}
            onRestore={onRestore}
          />
        );
      })}
    </div>
  );
};

/**
 * 接力舞台：容器测量、hover 高亮与连接线布局集中在这里，
 * 让外层 section 只负责语义包裹。
 */
const HandoffStage = ({
  agents,
  handoffs,
  agentById,
  onAssign,
  onRestore,
}: {
  agents: AgentHandoffAgent[];
  handoffs: AgentHandoffGroup[];
  agentById: Map<string, AgentHandoffAgent>;
  onAssign?: (id: string) => void;
  onRestore?: (id: string) => void;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredLeg, setHoveredLeg] = useState<string | null>(null);
  const legIds = useMemo(() => handoffs.map((group) => group.id), [handoffs]);
  const layout = useConnectorLayout(
    containerRef,
    agents.map((agent) => agent.id).join(","),
    legIds,
  );

  // 被 hover 的交接腿两端对应的代理
  const highlightedAgents = useMemo(() => {
    if (!hoveredLeg) return null;
    const group = handoffs.find((item) => item.id === hoveredLeg);
    return group ? new Set([group.from, group.to]) : null;
  }, [hoveredLeg, handoffs]);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-8">
      <HandoffConnectorLayer layout={layout} hoveredLeg={hoveredLeg} />
      <HandoffAgentChain
        agents={agents}
        highlightedAgents={highlightedAgents}
        onAssign={onAssign}
      />
      <HandoffLegGrid
        handoffs={handoffs}
        agentById={agentById}
        hoveredLeg={hoveredLeg}
        onHover={setHoveredLeg}
        onRestore={onRestore}
      />
    </div>
  );
};
/** 圆角折线：拐角处用二次贝塞尔平滑过渡，模拟接力交接的曲线连接 */
const roundedPolyline = (points: Array<[number, number]>, radius: number) => {
  if (points.length < 2) return "";
  const first = points[0] as [number, number];
  let d = `M ${first[0]} ${first[1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i] as [number, number];
    const [nx, ny] = points[i + 1] as [number, number];
    const [px, py] = points[i - 1] as [number, number];
    // 入口方向
    const inLen = Math.hypot(x - px, y - py) || 1;
    const r1 = Math.min(radius, inLen / 2);
    const sx = x - ((x - px) / inLen) * r1;
    const sy = y - ((y - py) / inLen) * r1;
    // 出口方向
    const outLen = Math.hypot(nx - x, ny - y) || 1;
    const r2 = Math.min(radius, outLen / 2);
    const ex = x + ((nx - x) / outLen) * r2;
    const ey = y + ((ny - y) / outLen) * r2;
    d += ` L ${sx} ${sy} Q ${x} ${y} ${ex} ${ey}`;
  }
  const last = points[points.length - 1] as [number, number];
  return `${d} L ${last[0]} ${last[1]}`;
};

interface ConnectorPath {
  key: string;
  legId: string;
  d: string;
  /** 路径末端（交接卡）的锚点，用于光点起点定位 */
  x1: number;
  y1: number;
}

interface ConnectorMeasure {
  width: number;
  height: number;
  paths: ConnectorPath[];
}

interface AnchorPoint {
  x: number;
  y: number;
}

const measureLegPath = (
  container: HTMLElement,
  rect: DOMRect,
  centers: Map<string, AnchorPoint>,
  legId: string,
): ConnectorPath[] => {
  const el = container.querySelector<HTMLElement>(`[data-handoff-leg="${legId}"]`);
  if (!el) return [];
  const lr = el.getBoundingClientRect();
  const legX = lr.left - rect.left + lr.width / 2;
  const legY = lr.top - rect.top;
  const stem = Math.min(10, Math.max(0, legY));
  const paths: ConnectorPath[] = [];
  (["from", "to"] as const).forEach((side) => {
    const anchor = centers.get(el.dataset[`handoff${side === "from" ? "From" : "To"}`] ?? "");
    if (!anchor) return;
    const d = roundedPolyline(
      [
        [anchor.x, anchor.y],
        [anchor.x, legY - stem],
        [legX, legY - stem],
        [legX, legY],
      ],
      7,
    );
    paths.push({ key: `${legId}:${side}`, legId, d, x1: legX, y1: legY });
  });
  return paths;
};

const measureConnectors = (
  container: HTMLElement,
  agentIds: string[],
  legIds: string[],
): ConnectorMeasure | null => {
  const rect = container.getBoundingClientRect();
  if (rect.width === 0) return null;
  const centers = new Map<string, AnchorPoint>();
  agentIds.forEach((id) => {
    const el = container.querySelector<HTMLElement>(`[data-handoff-agent="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    centers.set(id, { x: r.left - rect.left + r.width / 2, y: r.bottom - rect.top });
  });
  const paths = legIds.flatMap((legId) => measureLegPath(container, rect, centers, legId));
  return { width: rect.width, height: rect.height, paths };
};

/** 连接布局：容器尺寸、代理增删换序或交接腿变化时重算锚点折线 */
const useConnectorLayout = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  agentsKey: string,
  legIds: string[],
) => {
  const [layout, setLayout] = useState<ConnectorMeasure | null>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const agentIds = agentsKey.split(",").filter(Boolean);
    const measure = () => {
      setLayout(measureConnectors(container, agentIds, legIds));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, agentsKey, legIds]);
  return layout;
};

/** 沿连接路径循环流动的光点（prefers-reduced-motion 下静止在末端） */
const FlowDot = ({ path }: { path: ConnectorPath }) => (
  <span
    aria-hidden="true"
    className="agent-handoff-flow-dot absolute size-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.9)] dark:bg-sky-300"
    style={{
      offsetPath: `path("${path.d}")`,
      animation: "agent-handoff-flow 2.6s linear infinite",
    }}
  />
);

const LEG_STROKE = "stroke-sky-400/45 dark:stroke-sky-400/35";
const LEG_STROKE_ACTIVE = "stroke-sky-500/90 dark:stroke-sky-400/90";

const ConnectorSvgPaths = ({
  layout,
  hoveredLeg,
}: {
  layout: ConnectorMeasure;
  hoveredLeg: string | null;
}) => (
  <svg
    aria-hidden="true"
    data-slot="agent-handoff-connectors"
    className="pointer-events-none absolute inset-0 z-0 overflow-visible"
    width={layout.width}
    height={layout.height}
    viewBox={`0 0 ${layout.width} ${layout.height}`}
  >
    {layout.paths.map((path) => (
      <path
        key={path.key}
        data-leg={path.legId}
        d={path.d}
        fill="none"
        strokeLinecap="round"
        strokeWidth={1.5}
        className={cn(
          "transition-colors duration-200 motion-reduce:transition-none",
          hoveredLeg === path.legId ? LEG_STROKE_ACTIVE : LEG_STROKE,
        )}
      />
    ))}
    {layout.paths.map((path) => (
      <circle
        key={`${path.key}-end`}
        cx={path.x1}
        cy={path.y1}
        r={3}
        className={cn(
          "fill-card transition-colors duration-200 motion-reduce:transition-none",
          hoveredLeg === path.legId
            ? "stroke-sky-500 dark:stroke-sky-400"
            : "stroke-sky-400/70 dark:stroke-sky-400/60",
        )}
        strokeWidth={1.5}
      />
    ))}
  </svg>
);

/** 连接曲线与流动光点两层叠加，布局未量定时不渲染 */
const HandoffConnectorLayer = ({
  layout,
  hoveredLeg,
}: {
  layout: ConnectorMeasure | null;
  hoveredLeg: string | null;
}) => {
  if (!layout || layout.paths.length === 0) return null;
  return (
    <>
      <ConnectorSvgPaths layout={layout} hoveredLeg={hoveredLeg} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {layout.paths.map((path) => (
          <FlowDot key={`${path.key}-dot`} path={path} />
        ))}
      </div>
    </>
  );
};
const KIND_ICON: Record<AgentHandoffItemKind, ReactNode> = {
  file: <FileText className="size-3" />,
  source: <Link2 className="size-3" />,
  fact: <CheckCircle2 className="size-3" />,
  decision: <GitBranch className="size-3" />,
  note: <StickyNote className="size-3" />,
};

const StatusPill = ({ status }: { status: AgentHandoffStatus }) => {
  const meta = AGENT_HANDOFF_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
        meta.chip,
      )}
    >
      {status === "working" && (
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      )}
      {meta.label}
    </span>
  );
};

/** 代理卡片顶部的彩色图标方块 */
const AgentToneBadge = ({ agent, small }: { agent: AgentHandoffAgent; small?: boolean }) => {
  const tone = AGENT_HANDOFF_TONE_META[agent.tone ?? "amber"];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold",
        small ? "size-4 rounded text-[9px]" : "size-8 text-[11px]",
        tone,
      )}
    >
      {agent.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
};

const RestoreButton = ({ onRestore }: { onRestore: () => void }) => (
  <button
    type="button"
    onClick={onRestore}
    className={cn(
      "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <RotateCcw aria-hidden="true" className="size-3" />
    恢复
  </button>
);

const HandoffItemRow = ({
  item,
  onRestore,
}: {
  item: AgentHandoffItem;
  onRestore?: (id: string) => void;
}) => {
  const kind = item.kind ?? "note";
  const meta = AGENT_HANDOFF_KIND_META[kind];
  return (
    <li className="m-0 flex items-start gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded",
          item.lost ? "bg-muted text-muted-foreground" : meta.chip,
        )}
      >
        {KIND_ICON[kind]}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "m-0 text-[11px] leading-snug",
            item.lost
              ? "text-muted-foreground line-through decoration-rose-400/60"
              : "font-medium text-foreground",
          )}
        >
          {item.label}
        </p>
        {item.detail && (
          <p className="m-0 text-[10px] leading-snug text-muted-foreground">{item.detail}</p>
        )}
      </div>
      {item.lost && onRestore && <RestoreButton onRestore={() => onRestore(item.id)} />}
    </li>
  );
};

/** 一段交接中「随交接传递」的绿色区块 */
const CarriedBlock = ({ items }: { items: AgentHandoffItem[] }) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-carried"
      className="rounded-lg border border-solid border-emerald-500/15 bg-emerald-500/[0.05] px-2 py-1.5 dark:border-emerald-400/15 dark:bg-emerald-500/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-emerald-800 dark:text-emerald-200">
        <PackageOpen aria-hidden="true" className="size-3" />
        随交接传递
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
};

/** 一段交接中「途中丢失」的红色区块 */
const LostBlock = ({
  items,
  onRestore,
}: {
  items: AgentHandoffItem[];
  onRestore?: (id: string) => void;
}) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-lost"
      className="rounded-lg border border-solid border-rose-500/15 bg-rose-500/[0.05] px-2 py-1.5 dark:border-rose-400/15 dark:bg-rose-500/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-rose-800 dark:text-rose-200">
        <PackageMinus aria-hidden="true" className="size-3" />
        途中丢失
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow key={item.id} item={item} onRestore={onRestore} />
        ))}
      </ul>
    </div>
  );
};

const LegHeaderButton = ({
  group,
  fromAgent,
  toAgent,
  open,
  panelId,
  onToggle,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  open: boolean;
  panelId: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    aria-controls={panelId}
    onClick={onToggle}
    className={cn(
      "flex w-full cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <AgentToneBadge agent={fromAgent} small />
    <span className="min-w-0 flex-none truncate text-[11px] font-semibold text-foreground">
      {fromAgent.name}
    </span>
    <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-sky-600 dark:text-sky-300" />
    <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold text-foreground">
      {toAgent.name}
    </span>
    <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
      {group.items.length}
    </span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
        !open && "-rotate-90",
      )}
    />
  </button>
);

const HandoffCard = ({
  group,
  fromAgent,
  toAgent,
  highlighted,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  highlighted?: boolean;
  onRestore?: (id: string) => void;
}) => {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  const carried = group.items.filter((item) => !item.lost);
  const lost = group.items.filter((item) => item.lost);
  return (
    <article
      data-slot="agent-handoff-leg"
      data-leg={group.id}
      data-highlighted={highlighted || undefined}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-solid bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none dark:shadow-[0_8px_20px_-16px_rgba(0,0,0,0.7)]",
        highlighted
          ? "border-sky-500/60 shadow-[0_0_0_3px_rgba(56,189,248,0.12)] dark:border-sky-400/60"
          : "border-border/75 dark:border-white/10",
      )}
    >
      <LegHeaderButton
        group={group}
        fromAgent={fromAgent}
        toAgent={toAgent}
        open={open}
        panelId={panelId}
        onToggle={() => setOpen((prev) => !prev)}
      />
      <LegPanel panelId={panelId} open={open}>
        <LegPanelItems
          carried={carried}
          lost={lost}
          empty={group.items.length === 0}
          onRestore={onRestore}
        />
      </LegPanel>
    </article>
  );
};

/** 交接腿展开面板容器：折叠态 hidden 保留在 DOM，边框与内边距集中在这里 */
const LegPanel = ({
  panelId,
  open,
  children,
}: {
  panelId: string;
  open: boolean;
  children: React.ReactNode;
}) => (
  <div
    id={panelId}
    hidden={!open}
    className="flex flex-col gap-1.5 border-t border-solid border-border/55 px-3 py-2 dark:border-white/8"
  >
    {children}
  </div>
);

const LegPanelItems = ({
  carried,
  lost,
  empty,
  onRestore,
}: {
  carried: AgentHandoffItem[];
  lost: AgentHandoffItem[];
  empty: boolean;
  onRestore?: (id: string) => void;
}) => (
  <>
    <CarriedBlock items={carried} />
    <LostBlock items={lost} onRestore={onRestore} />
    {empty && <p className="m-0 text-[11px] text-muted-foreground">本次交接没有记录条目。</p>}
  </>
);
const HANDOFF_KEYFRAMES =
  "@keyframes agent-handoff-flow{from{offset-distance:0%}to{offset-distance:100%}}@media (prefers-reduced-motion:reduce){.agent-handoff-flow-dot{animation:none;offset-distance:100%}}";

const HandoffHeader = ({
  title,
  agentCount,
  handoffCount,
}: {
  title: string;
  agentCount: number;
  handoffCount: number;
}) => (
  <header className="flex flex-wrap items-center justify-between gap-2">
    <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
      {title}
    </h2>
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
      {agentCount} 位代理 · {handoffCount} 次交接
    </span>
  </header>
);

export const AgentHandoff = ({
  agents,
  handoffs,
  onAssign,
  onRestore,
  title = "代理接力",
  className,
  ...props
}: AgentHandoffProps) => {
  const landmarkId = useId();
  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents]);

  return (
    <section
      data-slot="agent-handoff"
      aria-label={`${title} ${landmarkId}`}
      className={cn("flex w-full flex-col gap-2.5 font-sans text-foreground", className)}
      {...props}
    >
      <HandoffHeader title={title} agentCount={agents.length} handoffCount={handoffs.length} />
      <HandoffStage
        agents={agents}
        handoffs={handoffs}
        agentById={agentById}
        onAssign={onAssign}
        onRestore={onRestore}
      />
      <style>{HANDOFF_KEYFRAMES}</style>
    </section>
  );
};
