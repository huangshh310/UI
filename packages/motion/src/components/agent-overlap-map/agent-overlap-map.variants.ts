import type { OverlapSeverity } from "./agent-overlap-map.types.js";

export const overlapStyles = {
  shell:
    "relative box-border w-full rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [&_*]:box-border",
  header: "flex flex-wrap items-center justify-between gap-2 pb-4",
  count:
    "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground",
  legend: "flex flex-wrap items-center gap-3 text-xs text-muted-foreground",
  chip: "relative z-10 flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl border-0 bg-card px-3 text-left shadow-xs ring-1 ring-border/75 transition-[opacity,box-shadow,background-color] duration-(--ui-duration-normal) outline-none hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  chipActive: "bg-muted/45 shadow-sm ring-foreground/25",
  badge:
    "relative z-10 inline-flex h-7 max-w-[152px] cursor-pointer items-center justify-center rounded-lg border-0 px-2.5 text-xs font-medium transition-[opacity,box-shadow,transform] duration-(--ui-duration-normal) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  footer:
    "mt-4 flex flex-wrap items-center gap-2 border-t border-border/65 pt-3 text-xs text-muted-foreground",
  dialog:
    "absolute z-30 m-0 w-[284px] max-w-[calc(100%-16px)] rounded-2xl border-0 bg-popover p-4 text-left text-xs text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
} as const;

export const SEVERITY_BADGE: Record<OverlapSeverity, string> = {
  high: "bg-destructive/12 text-destructive ring-1 ring-destructive/25 hover:ring-destructive/50",
  medium: "bg-warning/15 text-warning ring-1 ring-warning/30 hover:ring-warning/55",
  low: "bg-muted text-muted-foreground ring-1 ring-border/80 hover:ring-foreground/30",
};

export const SEVERITY_BADGE_ACTIVE: Record<OverlapSeverity, string> = {
  high: "ring-destructive/65 shadow-xs",
  medium: "ring-warning/70 shadow-xs",
  low: "ring-foreground/40 shadow-xs",
};

export const SEVERITY_DOT: Record<OverlapSeverity, string> = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground",
};

export const SEVERITY_STROKE: Record<OverlapSeverity, string> = {
  high: "var(--ui-destructive)",
  medium: "var(--ui-warning)",
  low: "var(--ui-muted-foreground)",
};
