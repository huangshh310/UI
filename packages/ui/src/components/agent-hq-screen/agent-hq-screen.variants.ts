import { cva } from "class-variance-authority";

export const agentHqRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-sm",
        true: "h-full min-h-[620px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentHqAgentStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        idle: "bg-secondary text-muted-foreground",
        needs_review: "bg-warning/14 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentHqDeliverableStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        pending_sign_off: "bg-warning/14 text-warning",
        signed_off: "bg-success/12 text-success",
        published: "bg-info/12 text-info",
        draft: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "draft" },
  },
);

export const agentHqAgentCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2.5 rounded-[12px] border-0 p-3.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral: "bg-card shadow-xs hover:shadow-sm",
        active: "bg-card shadow-sm ring-1 ring-ring",
        dimmed: "bg-card/70 opacity-65 shadow-2xs hover:opacity-100 hover:shadow-xs",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqMatrixNodeVariants = cva(
  "box-border flex flex-col gap-2.5 rounded-[12px] border-0 p-3.5 transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      linkState: {
        neutral: "bg-card shadow-xs",
        linked: "bg-card shadow-sm ring-1 ring-ring",
        dimmed: "bg-card/70 opacity-65 shadow-2xs",
      },
    },
    defaultVariants: { linkState: "neutral" },
  },
);

export const agentHqLogLevelBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none",
  {
    variants: {
      level: {
        info: "bg-secondary text-muted-foreground",
        warn: "bg-warning/14 text-warning",
        success: "bg-success/12 text-success",
      },
    },
    defaultVariants: { level: "info" },
  },
);

export const agentHqMetricCardVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-[12px] border-0 bg-card px-3.5 py-2.5 shadow-xs",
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
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const hqSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const hqScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
