import type { KpiDeltaSentiment } from "./kpi-chart.types.js";

export const kcRoot = [
  "group/kc @container/kc relative box-border grid grid-cols-1 min-w-0 w-full max-w-[460px] overflow-visible font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-xs)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[var(--ui-shadow-sm)]",
].join(" ");

export const kcInner = [
  "grid grid-cols-1 min-w-0 rounded-[inherit] bg-card",
  "group-data-[surface=classic]/kc:rounded-[15px] group-data-[surface=classic]/kc:border group-data-[surface=classic]/kc:border-border/75 group-data-[surface=classic]/kc:shadow-2xs",
].join(" ");

export const kcBody = "grid grid-cols-1 min-w-0 px-4 pt-[14px] pb-3";

export const kcValue =
  "m-0 font-mono text-[24px] leading-[32px] font-semibold tracking-tight text-foreground tabular-nums";

export const kcDeltaPill =
  "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] leading-none font-medium tabular-nums";

export const DELTA_SENTIMENT_CLASSES: Record<KpiDeltaSentiment, string> = {
  positive: "bg-success-soft text-success",
  negative: "bg-destructive-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export const kcPlotArea = [
  "relative m-0 h-[124px] w-full cursor-crosshair select-none touch-none rounded-sm",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const kcGridLine =
  "pointer-events-none absolute inset-x-0 h-px bg-border/75 group-data-[surface=classic]/kc:bg-transparent group-data-[surface=classic]/kc:border-t group-data-[surface=classic]/kc:border-dashed group-data-[surface=classic]/kc:border-border/85";

export const kcGuideLine =
  "pointer-events-none absolute top-0 bottom-0 w-px -translate-x-1/2 bg-border-strong/75";

export const kcActiveDot =
  "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card";

export const kcTooltip = [
  "pointer-events-none absolute top-1 z-20 min-w-[148px] rounded-[10px] border border-border/85 bg-popover px-2.5 py-2 text-popover-foreground",
  "shadow-[var(--ui-shadow-lg)] transition-[left,right] duration-(--ui-duration-fast)",
].join(" ");

export const kcFooter =
  "border-t border-border/70 px-4 py-[10px] text-xs leading-4 text-muted-foreground";
