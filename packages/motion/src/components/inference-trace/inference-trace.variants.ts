import type { CSSProperties } from "react";
import type { InferenceTraceStepKind } from "./inference-trace.types.js";

export const itrcRoot = [
  "group/itrc @container/itrc box-border grid grid-cols-1 min-w-0 w-full max-w-[36.25rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-2xl data-[surface=classic]:p-[18px] data-[surface=classic]:text-sm",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const itrcHeader = "flex flex-wrap items-center justify-between gap-3";

export const itrcIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/itrc:size-[34px] group-data-[surface=classic]/itrc:rounded-[10px]",
].join(" ");

export const itrcBadge = [
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-xs font-medium tabular-nums transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/itrc:h-[26px] group-data-[surface=classic]/itrc:rounded-full group-data-[surface=classic]/itrc:px-3 group-data-[surface=classic]/itrc:text-[12.5px] group-data-[surface=classic]/itrc:font-semibold",
].join(" ");

export const itrcBadgeRunning = "bg-muted text-foreground";
export const itrcBadgeDone = "bg-success/14 text-success dark:bg-success/18";

export const itrcGridCols = [
  "grid items-center gap-x-3",
  "grid-cols-[minmax(0,1fr)_auto] @min-[26.25rem]/itrc:grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_3.25rem] @min-[32.5rem]/itrc:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)_3.625rem]",
].join(" ");

export const itrcRow = [
  itrcGridCols,
  "min-w-0 min-h-[44px] py-1 @min-[26.25rem]/itrc:min-h-[34px] @min-[26.25rem]/itrc:py-0",
  "group-data-[surface=classic]/itrc:min-h-[46px] @min-[26.25rem]/itrc:group-data-[surface=classic]/itrc:min-h-9",
].join(" ");

export const itrcTrackCell =
  "relative col-span-2 mt-1 flex h-4 min-w-0 items-center overflow-hidden @min-[26.25rem]/itrc:col-span-1 @min-[26.25rem]/itrc:mt-0 @min-[26.25rem]/itrc:h-full";

export const itrcBarBase = [
  "relative overflow-hidden h-2 @min-[26.25rem]/itrc:h-2.5 rounded-[3px] min-w-[2px]",
  "group-data-[surface=classic]/itrc:h-[9px] @min-[26.25rem]/itrc:group-data-[surface=classic]/itrc:h-[11px] group-data-[surface=classic]/itrc:rounded-full",
].join(" ");

export const itrcSummary = [
  "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-muted/65 px-3.5 py-2.5 text-xs",
  "group-data-[surface=classic]/itrc:rounded-xl group-data-[surface=classic]/itrc:px-4 group-data-[surface=classic]/itrc:py-3 group-data-[surface=classic]/itrc:text-[13px]",
].join(" ");

export const STEP_BAR_STYLE: Record<InferenceTraceStepKind, CSSProperties> = {
  load: { background: "var(--ui-context-tools)" },
  tokenize: { background: "color-mix(in srgb, var(--ui-foreground) 32%, transparent)" },
  prefill: { background: "var(--ui-trail)" },
  cache: { background: "color-mix(in srgb, var(--ui-trail) 38%, var(--ui-card))" },
  decode: {
    backgroundImage:
      "repeating-linear-gradient(90deg, var(--ui-context-summary) 0 3px, color-mix(in srgb, var(--ui-context-summary) 42%, var(--ui-card)) 3px 4px)",
  },
  stream: { background: "color-mix(in srgb, var(--ui-context-summary) 45%, var(--ui-card))" },
  other: { background: "color-mix(in srgb, var(--ui-foreground) 28%, transparent)" },
};
