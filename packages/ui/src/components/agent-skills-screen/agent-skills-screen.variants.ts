import { cva } from "class-variance-authority";

export const agentSkillsRootVariants = cva(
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

export const agentSkillsTabVariants = cva(
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "border-transparent bg-primary text-primary-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentSkillsCardVariants = cva(
  "box-border flex min-w-0 flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "border-ring/50 bg-secondary ring-1 ring-ring",
        false: "border-border bg-card hover:shadow-xs",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSkillsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "border-transparent bg-primary",
        false: "border-border bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-4",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSkillsRunStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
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
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-muted text-muted-foreground",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentSkillsHeaderClass =
  "box-border flex flex-col gap-3.5 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentSkillsScrollClass =
  "min-h-0 flex-1 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentSkillsInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentSkillsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-[11px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSkillsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
