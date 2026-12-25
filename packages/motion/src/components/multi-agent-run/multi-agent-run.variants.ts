import { cn } from "@matt-ui/utils";
import type { MultiAgentRunSurface } from "./multi-agent-run.types.js";

/** 分组折叠与摘要切换使用统一缓出曲线 */
export const MAR_EASE = [0.32, 0.72, 0, 1] as const;

export const MAR_COLLAPSE_DURATION = 0.24;

export const MAR_SWAP_DURATION = 0.2;

export const MULTI_AGENT_RUN_CSS = `[data-slot="mar-scroll"]:focus-visible ~ [data-slot="mar-fade"],
[data-slot="mar-scroll"]:has(:focus-visible) ~ [data-slot="mar-fade"] {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-mar-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-mar-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="mar-spinner"] {
  transform-origin: center;
  animation: matt-mar-spin 0.9s linear infinite;
}
[data-slot="mar-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 26%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 74%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-mar-shimmer 2s linear infinite;
}
}`;

export const marRootClass = (className?: string) =>
  cn(
    "relative box-border w-[380px] max-w-full font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const marCardClass = (surface: MultiAgentRunSurface) =>
  cn(
    "relative flex w-full flex-col overflow-hidden bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-xl border border-border-strong shadow-xs"
      : "rounded-2xl border border-border shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]",
  );

export const marStateWrapClass = (surface: MultiAgentRunSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-xl border border-border-strong shadow-xs"
      : "rounded-2xl border border-border",
  );

export const marPillClass = (active: boolean) =>
  cn(
    "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs leading-none font-medium tabular-nums",
    active ? "bg-info-soft text-info" : "bg-secondary text-muted-foreground",
  );

export const marFadeClass = (edge: "top" | "bottom", visible: boolean) =>
  cn(
    "pointer-events-none absolute inset-x-0 z-10 h-7 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
    edge === "top"
      ? "top-0 bg-gradient-to-b from-card to-transparent"
      : "bottom-0 bg-gradient-to-t from-card to-transparent",
    visible ? "opacity-100" : "opacity-0",
  );

export const MAR_CLS = {
  header:
    "flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4",
  headerTitleWrap: "flex min-w-0 flex-1 flex-col gap-0.5",
  headerTitle: "m-0 truncate text-[14px] leading-5 font-semibold text-card-foreground",
  headerSummary: "m-0 truncate text-xs leading-4 text-muted-foreground tabular-nums",
  scrollWrap: "relative w-full overflow-hidden",
  scrollArea:
    "w-full overflow-y-auto px-3 py-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  groupList: "m-0 flex list-none flex-col gap-1 p-0",
  groupItem: "flex flex-col",
  groupTrigger:
    "flex h-12 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent px-1.5 text-left outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  groupMeta: "flex min-w-0 flex-1 flex-col gap-0.5",
  groupTitle: "truncate text-[13px] leading-[18px] font-semibold text-card-foreground",
  groupSubRow: "flex min-w-0 items-center gap-1.5 text-xs leading-4 text-muted-foreground",
  groupSubText: "truncate",
  groupInlinePill:
    "inline-flex h-[18px] shrink-0 items-center rounded bg-info-soft px-1.5 text-[11px] leading-none font-medium text-info tabular-nums",
  chevron:
    "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  subList: "m-0 flex list-none flex-col p-0",
  subRow: "relative flex h-[30px] items-center gap-2 pr-1.5 pl-[34px]",
  treeCorner:
    "pointer-events-none absolute left-[17px] top-0 h-[15px] w-[13px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border-strong",
  treeFirstCorner:
    "pointer-events-none absolute left-[17px] -top-1 h-[19px] w-[13px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border-strong",
  treeStem:
    "pointer-events-none absolute left-[17px] top-[7px] bottom-0 w-[1.5px] bg-border-strong",
  leadAvatar:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
  subAvatar:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-card",
  subName: "shrink-0 text-[12.5px] leading-4 font-medium text-card-foreground",
  subTask: "min-w-0 flex-1 truncate text-[12.5px] leading-4 text-muted-foreground",
  planningRow: "flex min-h-12 items-center gap-2.5 rounded-lg px-1.5 py-2",
  jumpBtn:
    "absolute bottom-2.5 left-1/2 z-20 inline-flex size-7 -translate-x-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  footer:
    "flex h-[55px] shrink-0 items-center justify-between gap-2 border-t border-border/60 px-4",
  statsList: "m-0 flex min-w-0 flex-1 items-center gap-4 overflow-hidden p-0",
  statCell: "flex min-w-0 flex-col gap-0.5",
  statTerm: "flex items-center gap-1 text-[11px] leading-[14px] text-muted-foreground",
  statValue: "m-0 truncate text-xs leading-4 font-semibold text-card-foreground tabular-nums",
  actionBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card px-2.5 text-xs leading-none font-medium text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
