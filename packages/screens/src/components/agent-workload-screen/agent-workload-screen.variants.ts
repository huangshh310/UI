import { cva } from "class-variance-authority";

export const agentWorkloadRootVariants = cva(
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

export const agentWorkloadCellVariants = cva(
  "box-border flex h-8 w-full min-w-[44px] cursor-pointer appearance-none flex-col items-center justify-center rounded-md border-0 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      level: {
        idle: "bg-secondary/50 text-muted-foreground hover:bg-secondary",
        low: "bg-success/10 text-success hover:bg-success/16",
        medium: "bg-info/12 text-info hover:bg-info/18",
        high: "bg-warning/14 text-warning hover:bg-warning/20",
        critical: "bg-destructive/12 text-destructive hover:bg-destructive/18",
      },
      current: {
        true: "shadow-[inset_0_0_0_1px_var(--ui-ring)]",
        false: "",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { level: "idle", current: false, selected: false },
  },
);

export const agentWorkloadStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        active: "bg-success/12 text-success",
        throttled: "bg-warning/14 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "active" },
  },
);

export const agentWorkloadQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      level: {
        normal: "bg-primary",
        high: "bg-warning",
        critical: "bg-destructive",
        paused: "bg-muted-foreground/60",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const agentWorkloadLegendSwatchVariants = cva(
  "inline-block size-2.5 shrink-0 rounded-[3px]",
  {
    variants: {
      level: {
        idle: "bg-secondary",
        low: "bg-success/20",
        medium: "bg-info/25",
        high: "bg-warning/30",
        critical: "bg-destructive/25",
      },
    },
    defaultVariants: { level: "idle" },
  },
);

export const agentWorkloadHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentWorkloadScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-5 @[640px]:py-4";

export const agentWorkloadCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentWorkloadIconBtnClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentWorkloadActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
