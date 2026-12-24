import { cn } from "@matt-ui/utils";
import type { ComponentProps, CSSProperties } from "react";
import type {
  AgentSwimlaneCardProps,
  AgentSwimlaneCardSurface,
  SwimlanePriority,
} from "./agent-swimlane-card.types.js";

export const SWL_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
export const SWL_PROGRESS_GRADIENT = "linear-gradient(90deg, #ef5a4f, #f5c23d 50%, #3cb76a)";
export const SWL_AGENT_PALETTE = ["#0190fe", "#8b5cf6", "#13b3a0", "#ee3e9e", "#f28a2e"] as const;
export const SWL_WIRE_COLORS = { idle: "#dcdce0", active: "#83c7fe" } as const;
export const SWL_PIXEL_COORDS = [1, 4.2, 7.4] as const;
export const SWL_SIGNAL_HEIGHTS = [4, 7, 10, 13] as const;
export const SWL_HEX_PATH = "M8 1.6 13.5 4.8v6.4L8 14.4 2.5 11.2V4.8L8 1.6Z";
export const SWL_EDGE_MASK =
  "linear-gradient(90deg, transparent 0, #000 10px, #000 calc(100% - 14px), transparent 100%)";
export const SWL_SWEEP_BG =
  "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)";

export const SWL_LAYOUT = {
  tickHeaderH: 18,
  lanesBodyH: 104,
  barH: 22,
  pxPerSec: 15,
  leftPad: 8,
  barInset: 3,
  defaultWindow: 20,
} as const;

export const SWL_PRIORITY_META: Record<SwimlanePriority, { color: string; bars: number }> = {
  urgent: { color: "#ef5a4f", bars: 4 },
  high: { color: "#f28a2e", bars: 3 },
  medium: { color: "#f5c23d", bars: 2 },
  low: { color: "#0190fe", bars: 1 },
};

export const AGENT_SWIMLANE_CARD_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-swl-sweep {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(240%); }
}
@keyframes matt-swl-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
@keyframes matt-swl-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="swl-bar-sweep"] { animation: matt-swl-sweep 1.85s ease-in-out infinite; }
[data-slot="swl-pixel-live"] { animation: matt-swl-pixel 1.45s ease-in-out infinite; }
[data-slot="swl-folded-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-swl-shimmer 2.1s linear infinite;
}
}
@media (prefers-reduced-motion: reduce) {
[data-slot="swl-bar-sweep"] { display: none; }
[data-slot="swl-pixel-live"] { animation: none; opacity: 1; }
[data-slot="swl-folded-shimmer"] { animation: none; }
}`;

export const swlRootClass = (className?: string): string =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const swlCardClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "relative w-full max-w-[380px] rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.16)]",
  );

export const swlFoldedBtnClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "relative flex min-h-[79px] w-full max-w-[380px] cursor-pointer appearance-none flex-col justify-between gap-2.5 rounded-2xl bg-card px-3.5 py-3 text-left font-sans text-card-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs hover:border-border-strong hover:bg-secondary/25"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_-8px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_10px_24px_-8px_rgba(0,0,0,0.18)]",
  );

export const swlStateWrapClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "w-full max-w-[380px] rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const swlAgentBtnClass = (idle: boolean): string =>
  cn(
    "relative m-0 inline-flex size-[26px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-secondary/80 p-0 outline-none transition-opacity duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
    idle && "opacity-40",
  );

export const swlMenuItemClass = (danger: boolean): string =>
  cn(
    "m-0 flex w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    danger
      ? "text-destructive hover:bg-destructive-soft focus-visible:bg-destructive-soft"
      : "text-foreground hover:bg-secondary focus-visible:bg-secondary",
  );

export const swlLiveBarStyle = (
  left: number,
  top: number,
  width: number,
  height: number,
  color: string,
): CSSProperties => ({
  left,
  top,
  width,
  height,
  backgroundColor: `color-mix(in srgb, ${color} 14%, var(--ui-card))`,
  color: `color-mix(in srgb, ${color} 82%, var(--ui-foreground))`,
  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 34%, transparent)`,
});

const SWL_OWN_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,priority,agents,steps,menuItems,time,defaultTime,running,loop,speed,windowSpan,open,defaultOpen,onOpenChange,onTimeChange,surface,labels,className".split(
    ",",
  ),
);

export const omitSwimlaneCardProps = (
  props: AgentSwimlaneCardProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!SWL_OWN_KEYS.has(key)) rest[key] = value;
  }
  return rest as Omit<ComponentProps<"div">, "title">;
};

export const attachMenuDismiss = (
  wrap: HTMLDivElement | null,
  onClose: () => void,
): (() => void) => {
  const onDown = (e: MouseEvent) => {
    if (!wrap?.contains(e.target as Node)) onClose();
  };
  document.addEventListener("mousedown", onDown);
  return () => document.removeEventListener("mousedown", onDown);
};

export const SWL_ICON_PROPS = {
  size: 13,
  strokeWidth: 1.8,
  "aria-hidden": true as const,
};

export const SWL_CHROME_CFG = {
  hexPath: SWL_HEX_PATH,
  iconProps: SWL_ICON_PROPS,
  priorityMeta: SWL_PRIORITY_META,
  gradient: SWL_PROGRESS_GRADIENT,
  signalHeights: SWL_SIGNAL_HEIGHTS,
  spring: SWL_SPRING,
} as const;

export const handleSwimlaneMenuKey = (
  e: { key: string; preventDefault: () => void; stopPropagation: () => void },
  nodes: readonly (HTMLButtonElement | null)[],
  onClose: () => void,
): void => {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    onClose();
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    const active = nodes.find((el) => el === document.activeElement);
    active?.click();
    return;
  }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const idx = nodes.findIndex((el) => el === document.activeElement);
  nodes[(idx + (e.key === "ArrowDown" ? 1 : -1) + nodes.length) % nodes.length]?.focus();
};

export const SWL_CLS = {
  header: "flex items-center gap-2 px-3.5 pt-3 pb-2.5",
  titleBtn:
    "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  titleText: "truncate text-[13px] leading-5 font-semibold text-foreground",
  hexBadge: "inline-flex size-6 shrink-0 items-center justify-center rounded-lg",
  progressWrap: "inline-flex shrink-0 items-center gap-1.5",
  progressTrack: "relative block h-1.5 w-16 overflow-hidden rounded-full bg-secondary",
  percentText:
    "min-w-[28px] text-right text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  menuBtn:
    "m-0 inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  menuPopup:
    "absolute top-full right-0 z-30 mt-1 min-w-[132px] rounded-xl border border-border bg-card p-1 shadow-lg",
  stageGrid: "grid h-[122px] grid-cols-[26px_minmax(0,1fr)] gap-2 px-3.5",
  tooltip:
    "pointer-events-none absolute top-1/2 left-[32px] z-20 -translate-y-1/2 rounded-md bg-foreground px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-background shadow-md",
  viewport: "relative h-full min-w-0 overflow-hidden",
  tickCol: "pointer-events-none absolute top-0 bottom-0",
  tickLabel:
    "block -translate-x-1/2 text-[10px] leading-[18px] text-muted-foreground/70 tabular-nums",
  laneRow: "pointer-events-none absolute right-0 left-0",
  planBar:
    "pointer-events-none absolute flex items-center gap-1 overflow-hidden rounded-[6px] bg-secondary px-1.5 text-[11px] leading-none font-medium text-muted-foreground/60",
  liveBar:
    "pointer-events-none absolute flex items-center gap-1 overflow-hidden rounded-[6px] px-1.5 text-[11px] leading-none font-medium",
  sweep: "pointer-events-none absolute inset-y-0 left-0 w-10",
  liveEdge: "pointer-events-none absolute top-0 right-0 bottom-0 w-[2px]",
  wireSvg: "pointer-events-none absolute top-0 left-0 overflow-visible",
  nowLine: "pointer-events-none absolute top-0 bottom-0 w-px bg-[#0190fe]",
  nowDot: "absolute -top-[2.5px] -left-[2px] block size-[5px] rounded-full bg-[#0190fe]",
  factsGrid:
    "grid grid-cols-2 gap-x-3 gap-y-2 border-0 border-t border-solid border-border/75 px-3.5 pt-2.5 pb-3",
  factRow: "flex min-w-0 items-center justify-between gap-2 text-xs leading-4",
  factLabel: "inline-flex min-w-0 items-center gap-1.5 text-muted-foreground",
  factValue: "shrink-0 font-medium text-foreground tabular-nums",
  foldedRow: "flex w-full items-center justify-between gap-2",
  foldedMeta: "flex min-w-0 items-center gap-2 text-xs leading-4",
  foldedClock: "inline-flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums",
  foldedStack: "flex shrink-0 items-center -space-x-1.5",
  foldedAvatar:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)] ring-2 ring-card",
} as const;
