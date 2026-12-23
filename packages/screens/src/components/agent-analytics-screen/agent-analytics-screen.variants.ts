import { cva } from "class-variance-authority";

export const agentAnalyticsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentAnalyticsDeltaVariants = cva(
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

export const agentAnalyticsLegendBtnVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        active: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-ring)]",
        normal:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        dimmed:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { state: "normal" },
  },
);

export const agentAnalyticsToneDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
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
  "block h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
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
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/60",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentAnalyticsTickBtnVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 px-2.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentAnalyticsHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentAnalyticsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentAnalyticsCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentAnalyticsSelectClass =
  "box-border h-7 min-w-[116px] cursor-pointer rounded-lg border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentAnalyticsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
