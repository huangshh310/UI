import type { ContextEntryKind } from "./context-compaction.types.js";

export const compactionShell =
  "@container box-border w-full max-w-[460px] min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border [&_*]:box-border";

export const entryColors = {
  system: "text-muted-foreground/55",
  tools: "text-context-tools",
  user: "text-context-user",
  assistant: "text-trail",
  tool: "text-context-tool",
  file: "text-context-file",
  summary: "text-context-summary",
} satisfies Record<ContextEntryKind, string>;

export const compactionFocus =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const compactionMotion = `
@keyframes matt-compact-sweep {from{transform:translateX(-100%)}to{transform:translateX(300%)}}
@keyframes matt-compact-enter {from{opacity:0;transform:translateY(4px)}}
@keyframes matt-compact-pulse {50%{opacity:.35}}
`;

export const compactionSweep =
  "pointer-events-none absolute inset-y-0 left-0 w-1/2 motion-safe:animate-[matt-compact-sweep_calc(var(--ui-duration-slow)*4)_linear_infinite]";
export const compactionEnter =
  "animate-[matt-compact-enter_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none";
