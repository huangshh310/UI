import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  AgentTaskCardProps,
  AgentTaskCardSurface,
  AgentTaskPriority,
} from "./agent-task-card.types.js";

export const ATC_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
export const ATC_PROGRESS_GRADIENT = "linear-gradient(90deg, #ef5a4f, #f5c23d 50%, #3cb76a)";
export const ATC_AGENT_PALETTE = ["#0190fe", "#8b5cf6", "#13b3a0", "#ee3e9e", "#f28a2e"] as const;
export const ATC_PIXEL_COORDS = [1, 4.2, 7.4] as const;
export const ATC_SIGNAL_HEIGHTS = [4, 7, 10, 13] as const;
export const ATC_HEX_PATH = "M8 1.6 13.5 4.8v6.4L8 14.4 2.5 11.2V4.8L8 1.6Z";
export const ATC_SWEEP_BG =
  "linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)";
export const ATC_TEXT_FADE_MASK =
  "linear-gradient(90deg, #000 0, #000 calc(100% - 18px), transparent 100%)";

export const ATC_RAIL = {
  rowHeight: 30,
  baseX: 6,
  laneStep: 12,
  stubDrop: 25.5,
  wireColor: "#83c7fe",
  liveColor: "#0190fe",
} as const;

export const ATC_PRIORITY_META: Record<AgentTaskPriority, { color: string; bars: number }> = {
  urgent: { color: "#ef5a4f", bars: 4 },
  high: { color: "#f28a2e", bars: 3 },
  medium: { color: "#f5c23d", bars: 2 },
  low: { color: "var(--ui-muted-foreground)", bars: 1 },
};

export const AGENT_TASK_CARD_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-atc-sweep {
  0% { transform: translateX(-130%); }
  100% { transform: translateX(260%); }
}
@keyframes matt-atc-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-atc-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
@keyframes matt-atc-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="atc-bar-sweep"] { animation: matt-atc-sweep 1.85s ease-in-out infinite; }
[data-slot="atc-live-arc"] { animation: matt-atc-spin 1.2s linear infinite; }
[data-slot="atc-retry-spin"] { animation: matt-atc-spin 1.8s linear infinite; }
[data-slot="atc-pixel-live"] { animation: matt-atc-pixel 1.45s ease-in-out infinite; }
[data-slot="atc-live-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-foreground) 25%, var(--ui-muted-foreground) 50%, var(--ui-foreground) 75%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-atc-shimmer 2.2s linear infinite;
}
}
@media (prefers-reduced-motion: reduce) {
[data-slot="atc-bar-sweep"] { display: none; }
[data-slot="atc-live-arc"] { animation: none; }
[data-slot="atc-retry-spin"] { animation: none; }
[data-slot="atc-pixel-live"] { animation: none; opacity: 1; }
[data-slot="atc-live-shimmer"] { animation: none; }
}`;

export const atcRootClass = (className?: string): string =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atcCardClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "relative w-full max-w-[380px] rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.16)]",
  );

export const atcFoldedBtnClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "relative flex min-h-[78px] w-full max-w-[380px] cursor-pointer appearance-none flex-col justify-between gap-2.5 rounded-2xl bg-card px-3.5 py-3 text-left font-sans text-card-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs hover:border-border-strong hover:bg-secondary/25"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_-8px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_10px_24px_-8px_rgba(0,0,0,0.18)]",
  );

export const atcStateWrapClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "w-full max-w-[380px] rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const atcMenuItemClass = (danger: boolean): string =>
  cn(
    "m-0 flex w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    danger
      ? "text-destructive hover:bg-destructive-soft focus-visible:bg-destructive-soft"
      : "text-foreground hover:bg-secondary focus-visible:bg-secondary",
  );

const ATC_OWN_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,icon,color,priority,runtime,taskStatus,progress,agents,subtasks,menuItems,open,defaultOpen,onOpenChange,surface,labels,className".split(
    ",",
  ),
);

export const omitTaskCardProps = (
  props: AgentTaskCardProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!ATC_OWN_KEYS.has(key)) rest[key] = value;
  }
  return rest as Omit<ComponentProps<"div">, "title">;
};

export const attachTaskMenuDismiss = (
  wrap: HTMLDivElement | null,
  onClose: () => void,
): (() => void) => {
  const onDown = (event: MouseEvent) => {
    if (!wrap?.contains(event.target as Node)) onClose();
  };
  document.addEventListener("mousedown", onDown);
  return () => document.removeEventListener("mousedown", onDown);
};

const resolveMenuNextIndex = (
  key: string,
  nodes: readonly (HTMLButtonElement | null)[],
): number | undefined => {
  const len = nodes.length;
  if (len === 0) return undefined;
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  if (key !== "ArrowDown" && key !== "ArrowUp") return undefined;
  const idx = nodes.findIndex((el) => el === document.activeElement);
  return (idx + (key === "ArrowDown" ? 1 : -1) + len) % len;
};

export const handleTaskMenuKey = (
  event: { key: string; preventDefault: () => void; stopPropagation: () => void },
  nodes: readonly (HTMLButtonElement | null)[],
  onClose: () => void,
): void => {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    return;
  }
  const nextIndex = resolveMenuNextIndex(event.key, nodes);
  if (nextIndex === undefined) return;
  event.preventDefault();
  nodes[nextIndex]?.focus();
};

export const ATC_CLS = {
  header: "flex items-center gap-2 px-3.5 pt-3 pb-2",
  titleBtn:
    "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  titleText: "truncate text-[13px] leading-5 font-medium text-foreground",
  hexBadge: "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px]",
  progressWrap: "inline-flex shrink-0 items-center gap-1.5",
  progressTrack: "relative block h-1.5 w-16 overflow-hidden rounded-full bg-secondary",
  progressSweep: "pointer-events-none absolute inset-y-0 left-0 w-7",
  percentText:
    "min-w-[28px] text-right text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  menuBtn:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  menuPopup:
    "absolute top-full right-0 z-30 mt-1 min-w-[136px] rounded-xl border border-border bg-card p-1 shadow-lg",
  subtasksWrap: "relative px-3.5 py-1",
  railSvg: "pointer-events-none absolute top-1 left-3.5 overflow-visible",
  subtaskList: "relative m-0 list-none p-0",
  subtaskRow: "flex h-[30px] items-center justify-between gap-2 text-xs leading-5",
  retryBadge:
    "inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] leading-none font-medium text-foreground tabular-nums",
  retryReason: "truncate text-[11px] leading-4 text-muted-foreground",
  metaDl:
    "m-0 grid grid-cols-[88px_minmax(0,1fr)] gap-y-1.5 border-0 border-t border-solid border-border/75 px-3.5 py-2.5 text-xs leading-5",
  metaDt: "text-muted-foreground",
  metaDd: "m-0 flex min-w-0 items-center gap-1.5 font-medium text-foreground tabular-nums",
  pillsList: "m-0 flex list-none flex-wrap items-center gap-1.5 px-3.5 pt-0.5 pb-3",
  pillItem:
    "inline-flex h-[26px] items-center gap-1.5 rounded-full bg-secondary px-2.5 text-xs leading-none font-medium text-foreground",
  foldedTopWithMenu: "flex w-full items-center gap-2 pr-8",
  foldedTopPlain: "flex w-full items-center gap-2",
  foldedBottom: "flex w-full items-center justify-between gap-2",
  foldedMeta: "flex min-w-0 items-center gap-2.5 text-xs leading-4",
  foldedStack: "flex shrink-0 items-center -space-x-1.5",
  foldedChip:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)] ring-2 ring-card",
  foldedOverflow:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] leading-none font-medium text-foreground ring-2 ring-card tabular-nums",
} as const;
