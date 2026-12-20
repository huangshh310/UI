// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentHandoff：任务在多个代理之间的接力。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 组件负责渲染接力链、交接明细、加载 / 空 / 错误状态，分配与恢复动作经回调交给使用者。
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
  Fragment,
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const AGENT_HANDOFF_STATUS_META: Record<AgentHandoffStatus, { chip: string; dot: string }> =
  {
    idle: {
      chip: "bg-muted text-muted-foreground",
      dot: "bg-muted-foreground",
    },
    working: {
      chip: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
      dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
    },
    done: {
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

export const AGENT_HANDOFF_KIND_META: Record<AgentHandoffItemKind, { chip: string }> = {
  file: { chip: "bg-sky-500/10 text-sky-800 dark:bg-sky-500/14 dark:text-sky-200" },
  source: {
    chip: "bg-violet-500/10 text-violet-800 dark:bg-violet-500/14 dark:text-violet-200",
  },
  fact: {
    chip: "bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/14 dark:text-emerald-200",
  },
  decision: {
    chip: "bg-amber-500/12 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  },
  note: { chip: "bg-muted text-muted-foreground" },
};

export const handoffStyle = (columns: number) => `
[data-slot="agent-handoff"] { container: handoff / inline-size }
[data-slot="agent-handoff-stage"] {
  display:grid;
  grid-template-columns:minmax(0,1fr);
}
[data-slot="agent-handoff-stage"] > [data-handoff-agent]:where(:not(:first-child)) { margin-top:1rem }
[data-slot="agent-handoff-connectors"] { height:56px }
[data-slot="agent-handoff-connectors"] [data-track="wide"] { display:none }
[data-slot="agent-handoff-connectors"] span { transform:rotate(90deg) }
[data-slot="agent-handoff-connectors"] [data-flow] { opacity:0 }
[data-handoff-leg][data-active] [data-slot="agent-handoff-connectors"] span {
  color:var(--ui-primary-foreground);
  background:var(--ui-primary);
}
@container handoff (min-width:${columns * 15}rem) {
  [data-slot="agent-handoff-stage"][data-columns="${columns}"] {
    grid-template-columns:repeat(${columns * (columns - 1)},minmax(0,1fr));
    column-gap:.75rem;
  }
  [data-slot="agent-handoff-stage"][data-columns="${columns}"] > [data-handoff-agent] {
    grid-row:1;
    grid-column:span ${columns - 1};
    margin-top:0;
  }
  [data-slot="agent-handoff-stage"][data-columns="${columns}"] > [data-handoff-leg] {
    grid-row:2;
    grid-column:span ${columns};
  }
  [data-columns="${columns}"] [data-slot="agent-handoff-connectors"] { height:72px }
  [data-columns="${columns}"] [data-slot="agent-handoff-connectors"] [data-track="wide"] { display:block }
  [data-columns="${columns}"] [data-slot="agent-handoff-connectors"] [data-track="narrow"] { display:none }
  [data-columns="${columns}"] [data-slot="agent-handoff-connectors"] span { transform:none }
}
@keyframes agent-handoff-flow-${columns} {
  0% { opacity:0;stroke-dashoffset:var(--handoff-tail,0) }
  ${12 / (columns - 1)}%,${78 / (columns - 1)}% { opacity:1 }
  ${92 / (columns - 1)}%,100% { opacity:0;stroke-dashoffset:calc(var(--handoff-tail,0) - 1) }
}
@media (prefers-reduced-motion:no-preference) {
  [data-agent-count="${columns}"] [data-slot="agent-handoff-connectors"] [data-flow] {
    animation:agent-handoff-flow-${columns} ${(columns - 1) * 1.8}s cubic-bezier(.33,0,.67,1) calc(var(--handoff-index) * 1.8s) infinite;
  }
  [data-slot="agent-handoff-connectors"] [data-flow="trail"] { --handoff-tail:.12 }
}
`;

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
  /** 自定义图标节点（如模型品牌图标）；缺省用代理名首字母 */
  icon?: ReactNode;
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentHandoffData {
  /** 按接力顺序排列的代理 */
  agents: AgentHandoffAgent[];
  /** 交接记录，按 from → to 关联代理 */
  handoffs: AgentHandoffGroup[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentHandoffLabels extends DataStateLabels {
  /** 标题右侧的统计 */
  summary: (agentCount: number, handoffCount: number) => string;
  /** 代理状态徽章 */
  status: Record<AgentHandoffStatus, string>;
  /** 正在执行任务时的后缀 */
  inProgress: string;
  /** 代理没有任务时的提示 */
  waitingTask: string;
  /** 分配任务按钮 */
  assign: string;
  /** 恢复丢失条目按钮 */
  restore: string;
  /** 随交接传递区块标题 */
  carried: string;
  /** 途中丢失区块标题 */
  lost: string;
  /** 一次交接没有条目时的提示 */
  emptyLeg: string;
}

export interface AgentHandoffBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认「代理接力」 */
  title?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentHandoffLabels>;
  /** 覆盖成本格式化，默认 `$0.00` */
  formatCost?: (cost: number) => string;
  /** 覆盖耗时（秒）格式化，默认 `12.4s` / `2m 5s` */
  formatDuration?: (seconds: number) => string;
  /** 给空闲代理分配任务时触发；未提供时不渲染分配按钮 */
  onAssign?: (agentId: string) => void;
  /** 恢复丢失条目时触发；未提供时不渲染恢复按钮 */
  onRestore?: (itemId: string) => void;
}

export type AgentHandoffProps<TSource = AgentHandoffData> = AgentHandoffBaseProps &
  DataSourceProps<AgentHandoffData, TSource>;
const AgentIdentity = ({ agent, view }: { agent: AgentHandoffAgent; view: HandoffView }) => (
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
            {view.formatCost(agent.cost)}
          </span>
        )}
        <StatusPill status={agent.status} label={view.labels.status[agent.status]} />
      </div>
      {agent.duration !== undefined && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {view.formatDuration(agent.duration)}
        </span>
      )}
    </div>
  </div>
);

const AgentTaskFooter = ({
  agent,
  view,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  view: HandoffView;
  onAssign?: (id: string) => void;
}) => (
  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-muted/55 px-2.5 py-1.5 dark:bg-white/[0.04]">
    <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px]">
      {agent.task ? (
        <>
          <span className="truncate font-medium text-foreground">{agent.task}</span>
          {agent.status === "working" && (
            <span className="shrink-0 text-muted-foreground">{view.labels.inProgress}</span>
          )}
        </>
      ) : (
        <span className="truncate text-muted-foreground">{view.labels.waitingTask}</span>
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
        {view.labels.assign}
      </button>
    )}
  </div>
);

const AgentCard = ({
  agent,
  view,
  highlighted,
  onAssign,
}: {
  agent: AgentHandoffAgent;
  view: HandoffView;
  highlighted?: boolean;
  onAssign?: (id: string) => void;
}) => (
  <article
    data-slot="agent-handoff-agent"
    data-agent={agent.id}
    data-status={agent.status}
    data-highlighted={highlighted || undefined}
    className={cn(
      "flex h-full min-w-0 flex-col rounded-xl border border-solid bg-card p-3 shadow-sm transition-[border-color,box-shadow] duration-(--ui-duration-fast) motion-reduce:transition-none",
      highlighted ? "border-info/50 ring-2 ring-info/10" : "border-border",
    )}
  >
    <AgentIdentity agent={agent} view={view} />
    <p className="m-0 mt-2 flex-1 text-[11px] leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <AgentTaskFooter agent={agent} view={view} onAssign={onAssign} />
  </article>
);
interface Transfer {
  group: AgentHandoffGroup;
  from: AgentHandoffAgent;
  to: AgentHandoffAgent;
}

const TransferDetails = ({
  transfer,
  index,
  count,
  active,
  view,
  onHighlight,
  onRestore,
}: {
  transfer: Transfer;
  index: number;
  count: number;
  active: boolean;
  view: HandoffView;
  onHighlight: (group: AgentHandoffGroup | null) => void;
  onRestore: AgentHandoffBaseProps["onRestore"];
}) => (
  <div
    data-handoff-leg={transfer.group.id}
    data-handoff-from={transfer.from.id}
    data-handoff-to={transfer.to.id}
    data-active={active || undefined}
    className="min-w-0"
    style={{ "--handoff-index": index } as CSSProperties}
    onMouseEnter={() => onHighlight(transfer.group)}
    onMouseLeave={() => onHighlight(null)}
    onFocus={() => onHighlight(transfer.group)}
    onBlur={() => onHighlight(null)}
  >
    <HandoffConnector index={index} count={count} />
    <HandoffCard
      group={transfer.group}
      fromAgent={transfer.from}
      toAgent={transfer.to}
      labels={view.labels}
      highlighted={active}
      onRestore={onRestore}
    />
  </div>
);

const groupTransfers = (agents: AgentHandoffAgent[], handoffs: AgentHandoffGroup[]) => {
  const byId = new Map(agents.map((agent) => [agent.id, agent]));
  const outgoing = new Map<string, Transfer[]>();
  for (const group of handoffs) {
    const from = byId.get(group.from);
    const to = byId.get(group.to);
    if (!from || !to) continue;
    const transfer = { group, from, to };
    const previous = outgoing.get(from.id);
    if (previous) previous.push(transfer);
    else outgoing.set(from.id, [transfer]);
  }
  return outgoing;
};

const HandoffStage = ({
  agents,
  handoffs,
  view,
  onAssign,
  onRestore,
}: AgentHandoffData &
  Pick<AgentHandoffBaseProps, "onAssign" | "onRestore"> & { view: HandoffView }) => {
  const [highlight, setHighlight] = useState<AgentHandoffGroup | null>(null);
  const outgoing = useMemo(() => groupTransfers(agents, handoffs), [agents, handoffs]);
  const chain =
    handoffs.length === agents.length - 1 &&
    agents.every(
      (agent, i) => i === agents.length - 1 || outgoing.get(agent.id)?.[0]?.to === agents[i + 1],
    );
  return (
    <div data-slot="agent-handoff-stage" data-columns={chain ? agents.length : undefined}>
      {agents.map((agent, index) => (
        <Fragment key={agent.id}>
          <div data-handoff-agent={agent.id} className="min-w-0">
            <AgentCard
              agent={agent}
              view={view}
              highlighted={highlight?.from === agent.id || highlight?.to === agent.id}
              onAssign={onAssign}
            />
          </div>
          {outgoing.get(agent.id)?.map((transfer) => (
            <TransferDetails
              key={transfer.group.id}
              transfer={transfer}
              index={index}
              count={handoffs.length}
              active={highlight?.id === transfer.group.id}
              view={view}
              onHighlight={setHighlight}
              onRestore={onRestore}
            />
          ))}
        </Fragment>
      ))}
    </div>
  );
};
// 每段交接占下排一列，上排多一列。中间代理的入点和出点各向外移开，避免两条线重合。
const transferPath = (index: number, count: number) => {
  const scale = 400 / (count + 1);
  const start = (count / 2 - index) * scale;
  const inset = 0.13 * count * scale;
  const left = start + (index > 0 ? inset : 0);
  const right = start + count * scale - (index < count - 1 ? inset : 0);
  const bend = Math.min(28, (right - left) / 4);
  return `M${left} 0 Q${left} 36 ${left + bend} 36 H${right - bend} Q${right} 36 ${right} 0`;
};

const Pulse = ({ d }: { d: string }) => (
  <g fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" strokeOpacity="0.36" />
    <path
      data-flow="trail"
      d={d}
      pathLength="1"
      strokeWidth="3"
      strokeOpacity="0.35"
      strokeDasharray="0.12 2"
    />
    <path
      data-flow="glow"
      d={d}
      pathLength="1"
      strokeWidth="12"
      strokeOpacity="0.14"
      strokeDasharray="0.001 2"
    />
    <path data-flow="head" d={d} pathLength="1" strokeWidth="6" strokeDasharray="0.001 2" />
  </g>
);

const HandoffConnector = ({ index, count }: { index: number; count: number }) => (
  <div
    data-slot="agent-handoff-connectors"
    aria-hidden="true"
    className="pointer-events-none relative flex items-center justify-center text-info"
  >
    <svg
      data-track="wide"
      viewBox="0 0 400 72"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
    >
      <path
        d="M200 36 V72"
        stroke="currentColor"
        strokeOpacity="0.36"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <Pulse d={transferPath(index, count)} />
    </svg>
    <svg
      data-track="narrow"
      width="12"
      height="56"
      viewBox="0 0 12 56"
      className="absolute overflow-visible"
    >
      <Pulse d="M6 0 V56" />
    </svg>
    <span className="relative inline-flex size-6 items-center justify-center rounded-full border border-solid border-info/25 bg-card shadow-sm">
      <ArrowRight className="size-3.5" strokeWidth={2.25} />
    </span>
  </div>
);
const KIND_ICON: Record<AgentHandoffItemKind, ReactNode> = {
  file: <FileText className="size-3" />,
  source: <Link2 className="size-3" />,
  fact: <CheckCircle2 className="size-3" />,
  decision: <GitBranch className="size-3" />,
  note: <StickyNote className="size-3" />,
};

const RestoreButton = ({ label, onRestore }: { label: string; onRestore: () => void }) => (
  <button
    type="button"
    onClick={onRestore}
    className={cn(
      "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <RotateCcw aria-hidden="true" className="size-3" />
    {label}
  </button>
);

const HandoffItemRow = ({
  item,
  restoreLabel,
  onRestore,
}: {
  item: AgentHandoffItem;
  restoreLabel?: string;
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
      {item.lost && onRestore && restoreLabel && (
        <RestoreButton label={restoreLabel} onRestore={() => onRestore(item.id)} />
      )}
    </li>
  );
};

const CarriedBlock = ({ items, label }: { items: AgentHandoffItem[]; label: string }) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-carried"
      className="rounded-lg border border-solid border-emerald-500/15 bg-emerald-500/[0.05] px-2 py-1.5 dark:border-emerald-400/15 dark:bg-emerald-500/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-emerald-800 dark:text-emerald-200">
        <PackageOpen aria-hidden="true" className="size-3" />
        {label}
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

const LostBlock = ({
  items,
  labels,
  onRestore,
}: {
  items: AgentHandoffItem[];
  labels: AgentHandoffLabels;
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
        {labels.lost}
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow
            key={item.id}
            item={item}
            restoreLabel={labels.restore}
            onRestore={onRestore}
          />
        ))}
      </ul>
    </div>
  );
};
export const DEFAULT_AGENT_HANDOFF_LABELS: AgentHandoffLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无代理接力",
  summary: (agentCount, handoffCount) => `${agentCount} 位代理 · ${handoffCount} 次交接`,
  status: { idle: "空闲", working: "工作中", done: "已完成" },
  inProgress: "进行中…",
  waitingTask: "等待分配任务",
  assign: "分配任务",
  restore: "恢复",
  carried: "随交接传递",
  lost: "途中丢失",
  emptyLeg: "本次交接没有记录条目。",
};

const formatHandoffCost = (cost: number) => `$${cost.toFixed(2)}`;

const formatHandoffDuration = (seconds: number) =>
  seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`
    : `${seconds.toFixed(1)}s`;

/** 组件内部共享的文案与格式化 */
interface HandoffView {
  labels: AgentHandoffLabels;
  formatCost: (cost: number) => string;
  formatDuration: (seconds: number) => string;
}
export { KIND_ICON };

const StatusPill = ({ status, label }: { status: AgentHandoffStatus; label: string }) => {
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
      {label}
    </span>
  );
};

/** 代理卡片顶部的图标方块：自定义图标用中性底块，缺省首字母沿用语义色调 */
const AgentToneBadge = ({ agent, small }: { agent: AgentHandoffAgent; small?: boolean }) => {
  const tone = AGENT_HANDOFF_TONE_META[agent.tone ?? "amber"];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold",
        small ? "size-4 rounded text-[9px]" : "size-8 text-[11px]",
        agent.icon
          ? "border border-solid border-border/60 bg-card text-foreground dark:border-white/10"
          : tone,
      )}
    >
      {agent.icon ?? agent.name.trim().slice(0, 1).toUpperCase()}
    </span>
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
    <span className="min-w-0 truncate text-[11px] font-semibold text-foreground">
      {fromAgent.name}
    </span>
    <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-info" />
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
  labels,
  highlighted,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  labels: AgentHandoffLabels;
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
        "flex min-w-0 flex-col rounded-xl border border-solid bg-card shadow-sm transition-[border-color,box-shadow] duration-(--ui-duration-fast) motion-reduce:transition-none",
        highlighted ? "border-info/50 ring-2 ring-info/10" : "border-border",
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
          labels={labels}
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
  children: ReactNode;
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
  labels,
  onRestore,
}: {
  carried: AgentHandoffItem[];
  lost: AgentHandoffItem[];
  empty: boolean;
  labels: AgentHandoffLabels;
  onRestore?: (id: string) => void;
}) => (
  <>
    <CarriedBlock items={carried} label={labels.carried} />
    <LostBlock items={lost} labels={labels} onRestore={onRestore} />
    {empty && <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyLeg}</p>}
  </>
);
const HandoffHeader = ({
  titleId,
  title,
  summary,
}: {
  titleId: string;
  title: ReactNode;
  summary?: string;
}) => (
  <header
    data-slot="agent-handoff-header"
    className="flex flex-wrap items-center justify-between gap-2"
  >
    <h2
      id={titleId}
      className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground"
    >
      {title}
    </h2>
    {summary && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{summary}</span>
    )}
  </header>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentHandoffProps<TSource>) {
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
    labels: _labels,
    formatCost: _formatCost,
    formatDuration: _formatDuration,
    onAssign: _onAssign,
    onRestore: _onRestore,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useHandoffView({
  labels,
  formatCost,
  formatDuration,
}: Pick<AgentHandoffProps, "labels" | "formatCost" | "formatDuration">): HandoffView {
  const merged = useMemo(() => ({ ...DEFAULT_AGENT_HANDOFF_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    formatCost: formatCost ?? formatHandoffCost,
    formatDuration: formatDuration ?? formatHandoffDuration,
  };
}

export function AgentHandoff<TSource = AgentHandoffData>(props: AgentHandoffProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  const view = useHandoffView(props);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;
  const columns = Math.max(2, settled?.agents.length ?? 0);

  return (
    <article
      data-slot="agent-handoff"
      data-status={status}
      data-agent-count={columns}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 font-sans text-foreground",
        props.className,
      )}
      {...nativeArticleProps(props)}
    >
      <HandoffHeader
        titleId={titleId}
        title={props.title ?? "代理接力"}
        summary={settled && view.labels.summary(settled.agents.length, settled.handoffs.length)}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
      >
        {settled && (
          <HandoffStage
            agents={settled.agents}
            handoffs={settled.handoffs}
            view={view}
            onAssign={props.onAssign}
            onRestore={props.onRestore}
          />
        )}
      </DataState>
      {settled && <style>{handoffStyle(columns)}</style>}
    </article>
  );
}
