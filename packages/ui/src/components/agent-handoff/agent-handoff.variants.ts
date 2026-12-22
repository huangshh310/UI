/**
 * AgentHandoff 的状态、条目类型与连接线样式。
 */
import type {
  AgentHandoffItemKind,
  AgentHandoffStatus,
  AgentHandoffTone,
} from "./agent-handoff.types.js";

export const AGENT_HANDOFF_STATUS_META: Record<AgentHandoffStatus, { chip: string; dot: string }> =
  {
    idle: {
      chip: "bg-muted text-muted-foreground",
      dot: "bg-muted-foreground",
    },
    working: {
      chip: "bg-info-soft text-info",
      dot: "bg-palette-blue animate-pulse motion-reduce:animate-none",
    },
    done: {
      chip: "bg-success-soft text-success",
      dot: "bg-palette-green",
    },
  };

/** 代理图标底色的语义映射（tailwind 50/100 pastel 系） */
export const AGENT_HANDOFF_TONE_META: Record<AgentHandoffTone, string> = {
  amber: "bg-warning-soft text-warning",
  sky: "bg-info-soft text-info",
  violet: "bg-violet-100 text-violet-800 dark:bg-palette-purple/15 dark:text-violet-200",
  emerald: "bg-success-soft text-success",
  rose: "bg-destructive-soft text-destructive",
};

export const AGENT_HANDOFF_KIND_META: Record<AgentHandoffItemKind, { chip: string }> = {
  file: { chip: "bg-info-soft text-info" },
  source: {
    chip: "bg-palette-purple/10 text-violet-800 dark:bg-palette-purple/14 dark:text-violet-200",
  },
  fact: {
    chip: "bg-success-soft text-success",
  },
  decision: {
    chip: "bg-warning-soft text-warning",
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
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
