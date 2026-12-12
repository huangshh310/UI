/**
 * AgentHandoff 的状态、条目类型与连接线样式。
 */
import type {
  AgentHandoffItemKind,
  AgentHandoffStatus,
  AgentHandoffTone,
} from "./agent-handoff.types.js";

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
