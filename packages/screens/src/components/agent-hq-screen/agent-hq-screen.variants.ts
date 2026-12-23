import { cva } from "class-variance-authority";

export const agentHqRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentHqAgentStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        idle: "bg-secondary text-muted-foreground",
        needs_review: "bg-warning/15 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentHqDeliverableStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        pending_sign_off: "bg-warning/15 text-warning",
        signed_off: "bg-success/12 text-success",
        published: "bg-info/12 text-info",
        draft: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "draft" },
  },
);

export const agentHqAgentCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border-0 p-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_1px_3px_rgba(0,0,0,0.04)]",
        active: "bg-card shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.04)]",
        dimmed: "bg-card/80 opacity-55 shadow-[0_0_0_0.5px_var(--ui-border)] hover:opacity-100",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqMatrixNodeVariants = cva(
  "box-border flex flex-col gap-2 rounded-xl border-0 p-3 transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        linked: "bg-card shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.04)]",
        dimmed: "bg-card/80 opacity-55 shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqLogLevelBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none",
  {
    variants: {
      level: {
        info: "bg-info/12 text-info",
        warn: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
      },
    },
    defaultVariants: { level: "info" },
  },
);

export const agentHqMetricCardVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-xl border-0 bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]",
  {
    variants: {
      tone: {
        primary: "text-foreground",
        neutral: "text-foreground",
        warning: "text-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const agentHqMetricChipVariants = agentHqMetricCardVariants;

export const hqPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const hqSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const hqScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
