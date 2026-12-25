import type { ExperimentTone } from "./experiment-card.types.js";

export type LiftSentiment = "positive" | "negative" | "neutral";

export const ecRoot = [
  "group/ec @container/ec box-border grid grid-cols-1 min-w-0 w-full max-w-[340px] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const ecInner = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/ec:rounded-2xl group-data-[surface=classic]/ec:border group-data-[surface=classic]/ec:border-border/75 group-data-[surface=classic]/ec:shadow-2xs",
].join(" ");

export const ecHeadTrigger = [
  "absolute inset-0 z-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ecStatusPill =
  "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] leading-none font-medium";

export const STATUS_TONE_CLASSES: Record<ExperimentTone, string> = {
  green: "bg-success-soft text-success",
  red: "bg-destructive-soft text-destructive",
  amber: "bg-warning-soft text-warning",
  blue: "bg-info-soft text-info",
  violet: "bg-muted text-foreground",
  gray: "bg-muted text-muted-foreground",
};

export const STATUS_DOT_COLORS: Record<ExperimentTone, string> = {
  green: "var(--ui-success)",
  red: "var(--ui-destructive)",
  amber: "var(--ui-palette-amber)",
  blue: "var(--ui-signal)",
  violet: "var(--ui-palette-purple)",
  gray: "var(--ui-muted-foreground)",
};

export const ecLeadPill =
  "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[11px] leading-none font-medium tabular-nums";

export const ecLiftBadge =
  "inline-flex min-w-[46px] items-center justify-center rounded px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums";

export const LIFT_SENTIMENT_CLASSES: Record<LiftSentiment, string> = {
  positive: "bg-success-soft text-success",
  negative: "bg-destructive-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export const ecMetricSlider =
  "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 rounded-md bg-card shadow-2xs transition-transform duration-(--ui-duration-normal) ease-out";

export const ecMetricBtn = [
  "relative z-10 cursor-pointer truncate rounded-md border-0 bg-transparent px-2 py-1 text-[11px] font-medium transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ecVariantBtn = [
  "grid w-full cursor-pointer grid-cols-[20px_minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1.5 rounded-lg border-0 bg-transparent px-2 py-1.5 text-left transition-[background-color,opacity] duration-(--ui-duration-fast)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ecVariantBadge =
  "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold transition-colors duration-(--ui-duration-fast)";

export const ecBarTrack = "h-[3px] w-full overflow-hidden rounded-full bg-muted";

export const ecBarFill =
  "block h-full w-full origin-left rounded-full transition-transform duration-(--ui-duration-normal) ease-out";

export const ecCollapse =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out";

export const ecFooter = [
  "flex min-h-11 items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2 text-[11px] text-muted-foreground",
  "group-data-[surface=classic]/ec:border-t-0 group-data-[surface=classic]/ec:px-3 group-data-[surface=classic]/ec:py-2",
].join(" ");

export const ecActionBtn = [
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ec:rounded-full group-data-[surface=classic]/ec:px-3",
].join(" ");
