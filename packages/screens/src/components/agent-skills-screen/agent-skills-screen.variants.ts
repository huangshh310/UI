import { cva } from "class-variance-authority";

export const agentSkillsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentSkillsTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentSkillsCardVariants = cva(
  "box-border flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border-0 bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)] transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "ring-1 ring-signal",
        false: "hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.04)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSkillsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsRunStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        succeeded: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "succeeded" },
  },
);

export const agentSkillsRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-secondary text-muted-foreground",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentSkillsHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentSkillsScrollClass =
  "min-h-0 flex-1 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentSkillsInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentSkillsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSkillsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
