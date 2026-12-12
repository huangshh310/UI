// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
      "flex h-full min-w-0 flex-col rounded-xl border border-solid bg-card p-3 shadow-sm transition-[border-color,box-shadow] duration-(--ui-duration-fast) motion-reduce:transition-none",
      highlighted ? "border-info/50 ring-2 ring-info/10" : "border-border",
    )}
  >
    <AgentIdentity agent={agent} />
    <p className="m-0 mt-2 flex-1 text-[11px] leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <AgentTaskFooter agent={agent} onAssign={onAssign} />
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
  onHighlight,
  onRestore,
}: {
  transfer: Transfer;
  index: number;
  count: number;
  active: boolean;
  onHighlight: (group: AgentHandoffGroup | null) => void;
  onRestore: AgentHandoffProps["onRestore"];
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
  onAssign,
  onRestore,
}: Pick<AgentHandoffProps, "agents" | "handoffs" | "onAssign" | "onRestore">) => {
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

  return (
    <section
      data-slot="agent-handoff"
      data-agent-count={Math.max(2, agents.length)}
      aria-label={`${title} ${landmarkId}`}
      className={cn("flex w-full min-w-0 flex-col gap-4 font-sans text-foreground", className)}
      {...props}
    >
      <HandoffHeader title={title} agentCount={agents.length} handoffCount={handoffs.length} />
      <HandoffStage agents={agents} handoffs={handoffs} onAssign={onAssign} onRestore={onRestore} />
      <style>{handoffStyle(Math.max(2, agents.length))}</style>
    </section>
  );
};
