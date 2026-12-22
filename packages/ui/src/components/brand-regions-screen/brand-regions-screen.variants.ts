import { cva } from "class-variance-authority";

export const brandRegionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const brandRegionsMetricTabVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const brandRegionsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const brandRegionsRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary text-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsPinVariants = cva(
  "box-border inline-flex -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold shadow-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-transparent bg-primary text-primary-foreground shadow-xs",
        false: "border-border bg-card text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsBarFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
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
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const brandRegionsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const brandRegionsCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const brandRegionsSelectClass =
  "box-border h-9 min-w-[132px] cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
