import type { ModelFitTier } from "./model-fit.types.js";

export const mfitRoot = [
  "group/mfit @container/mfit box-border grid grid-cols-1 min-w-0 w-full max-w-[33.5rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:max-w-[35rem] data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-[18px] data-[surface=classic]:p-[18px]",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const mfitIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/mfit:size-[34px] group-data-[surface=classic]/mfit:rounded-[10px]",
].join(" ");

export const mfitSwitchWrap = [
  "inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/mfit:rounded-full group-data-[surface=classic]/mfit:p-1",
].join(" ");

export const mfitSwitchBtn = [
  "relative inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/mfit:rounded-full group-data-[surface=classic]/mfit:px-2.5",
].join(" ");

export const mfitFooter = [
  "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-3 py-2 text-xs text-muted-foreground",
  "group-data-[surface=classic]/mfit:rounded-xl group-data-[surface=classic]/mfit:border group-data-[surface=classic]/mfit:border-border/75 group-data-[surface=classic]/mfit:bg-muted/45 group-data-[surface=classic]/mfit:px-3.5 group-data-[surface=classic]/mfit:py-2.5 group-data-[surface=classic]/mfit:shadow-2xs",
].join(" ");

export const TIER_COLOR_VAR: Record<ModelFitTier, string> = {
  fast: "var(--ui-context-summary)",
  well: "var(--ui-trail)",
  tight: "var(--ui-context-tools)",
  no: "var(--ui-destructive)",
};
