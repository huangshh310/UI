import { cva } from "class-variance-authority";

export const agentInvestigationRootVariants = cva(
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

export const agentInvestigationSeverityVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase leading-none",
  {
    variants: {
      severity: {
        p0: "bg-destructive/15 text-destructive",
        p1: "bg-destructive/12 text-destructive",
        p2: "bg-warning/14 text-warning",
        p3: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { severity: "p1" },
  },
);

export const agentInvestigationIncidentStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        confirmed: "bg-success/12 text-success",
        "ruled-out": "bg-secondary text-muted-foreground",
        running: "bg-warning/14 text-warning",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentInvestigationNodeVariants = cva(
  "box-border flex h-[104px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)] transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-[0_0_0_0.5px_var(--ui-ring),0_2px_6px_rgba(0,0,0,0.04)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45 ring-1 ring-ring",
        false: "",
      },
      status: {
        confirmed: "",
        "ruled-out": "opacity-75",
        running: "ring-1 ring-warning/50",
        pending: "",
      },
    },
    defaultVariants: { selected: false, status: "pending" },
  },
);

export const agentInvestigationRiskVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentInvestigationScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentInvestigationCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentInvestigationPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInvestigationDangerBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
