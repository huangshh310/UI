import { cva } from "class-variance-authority";

export const agentWorkloadRootVariants = cva(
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

export const agentWorkloadCellVariants = cva(
  "box-border flex h-9 w-full min-w-[44px] cursor-pointer appearance-none flex-col items-center justify-center rounded-lg border font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      level: {
        idle: "border-border bg-muted text-muted-foreground hover:shadow-xs",
        low: "border-border bg-success/12 text-success hover:shadow-xs",
        medium: "border-border bg-secondary shadow-xs text-foreground hover:border-ring/50",
        high: "border-warning/40 bg-warning/14 text-warning hover:border-warning",
        critical:
          "border-destructive/40 bg-destructive/12 text-destructive hover:border-destructive",
      },
      current: {
        true: "ring-1 ring-ring",
        false: "",
      },
      selected: {
        true: "border-ring/50 ring-2 ring-ring",
        false: "",
      },
    },
    defaultVariants: { level: "idle", current: false, selected: false },
  },
);

export const agentWorkloadStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        active: "bg-success/12 text-success",
        throttled: "bg-warning/14 text-warning",
        paused: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "active" },
  },
);

export const agentWorkloadQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
  {
    variants: {
      level: {
        normal: "bg-primary",
        high: "bg-warning",
        critical: "bg-destructive",
        paused: "bg-muted-foreground",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const agentWorkloadLegendSwatchVariants = cva(
  "inline-block size-3 shrink-0 rounded border",
  {
    variants: {
      level: {
        idle: "border-border bg-muted",
        low: "border-border bg-success/12",
        medium: "border-border bg-secondary shadow-xs",
        high: "border-warning/40 bg-warning/14",
        critical: "border-destructive/40 bg-destructive/12",
      },
    },
    defaultVariants: { level: "idle" },
  },
);

export const agentWorkloadHeaderClass =
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentWorkloadScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentWorkloadCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentWorkloadIconBtnClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentWorkloadActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
