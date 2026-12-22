import { cva } from "class-variance-authority";

export const agentInvestigationRootVariants = cva(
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

export const agentInvestigationSeverityVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold uppercase",
  {
    variants: {
      severity: {
        p0: "bg-destructive text-destructive-foreground",
        p1: "bg-destructive/12 text-destructive",
        p2: "bg-warning/14 text-warning",
        p3: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { severity: "p1" },
  },
);

export const agentInvestigationIncidentStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        investigating: "bg-secondary text-foreground",
        "root-cause-found": "bg-warning/14 text-warning",
        "awaiting-approval": "bg-warning/14 text-warning",
        mitigated: "bg-success/12 text-success",
        reopened: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "investigating" },
  },
);

export const agentInvestigationStepStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
  {
    variants: {
      status: {
        confirmed: "bg-success/12 text-success",
        "ruled-out": "bg-muted text-muted-foreground",
        running: "bg-warning/14 text-warning",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentInvestigationNodeVariants = cva(
  "box-border flex h-[104px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-ring/50 bg-secondary ring-2 ring-ring",
        false: "border-border bg-card hover:bg-accent",
      },
      status: {
        confirmed: "",
        "ruled-out": "opacity-80",
        running: "",
        pending: "",
      },
    },
    defaultVariants: { selected: false, status: "pending" },
  },
);

export const agentInvestigationRiskVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "medium" },
  },
);

export const agentInvestigationFixStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        pending: "bg-warning/14 text-warning",
        approved: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentInvestigationHeaderClass =
  "box-border flex flex-col gap-3 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentInvestigationScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentInvestigationCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentInvestigationPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentInvestigationDangerBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-destructive/12 px-3 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
