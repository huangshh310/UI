import { cva } from "class-variance-authority";

export const assistantOverviewRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const assistantOverviewCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4";

export const assistantOverviewQuickBarClass =
  "box-border flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 transition-colors duration-(--ui-duration-fast) focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20";

export const assistantOverviewModeButtonVariants = cva(
  "box-border cursor-pointer appearance-none rounded-lg border px-2 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const assistantOverviewBarToneVariants = cva(
  "w-full rounded-t-md transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      intensity: {
        0: "bg-muted",
        1: "bg-primary/35",
        2: "bg-primary/70",
        3: "bg-primary",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { intensity: 1, selected: false },
  },
);

export const assistantOverviewQuotaToneVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      level: {
        normal: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
  {
    variants: {
      level: {
        normal: "bg-primary",
        warning: "bg-warning",
        critical: "bg-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
  {
    variants: {
      tone: {
        positive: "bg-success/12 text-success",
        negative: "bg-destructive/12 text-destructive",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const assistantOverviewRowButtonClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border border-transparent bg-transparent px-2.5 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:border-border hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
