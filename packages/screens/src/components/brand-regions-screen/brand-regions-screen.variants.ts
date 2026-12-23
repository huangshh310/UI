import { cva } from "class-variance-authority";

export const brandRegionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const brandRegionsMetricTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const brandRegionsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const brandRegionsRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 border-0 border-b border-border/50 px-4 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsPinVariants = cva(
  "box-border inline-flex -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-primary text-primary-foreground shadow-xs",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] hover:bg-secondary/80",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsBarFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const brandRegionsHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const brandRegionsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card px-4 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-6 @[640px]:py-5";

export const brandRegionsCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const brandRegionsSelectClass =
  "box-border h-7 min-w-[116px] cursor-pointer rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
