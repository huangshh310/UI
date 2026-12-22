import { cva } from "class-variance-authority";

export const agentAnalyticsRootVariants = cva(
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

export const agentAnalyticsDeltaVariants = cva(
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

export const agentAnalyticsLegendBtnVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      state: {
        active: "border-border bg-secondary text-foreground shadow-xs",
        normal: "border-border bg-background text-foreground hover:bg-accent",
        dimmed:
          "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { state: "normal" },
  },
);

export const agentAnalyticsToneDotVariants = cva("inline-block size-2.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      info: "bg-info",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const agentAnalyticsBarFillVariants = cva(
  "block h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const agentAnalyticsRowVariants = cva(
  "border-b border-border transition-colors duration-(--ui-duration-fast) last:border-b-0",
  {
    variants: {
      selected: {
        true: "bg-secondary",
        false: "bg-transparent hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentAnalyticsTickBtnVariants = cva(
  "box-border cursor-pointer appearance-none rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-transparent bg-primary text-primary-foreground shadow-xs",
        false:
          "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentAnalyticsHeaderClass =
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentAnalyticsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentAnalyticsCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentAnalyticsSelectClass =
  "box-border h-9 min-w-[132px] cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentAnalyticsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
