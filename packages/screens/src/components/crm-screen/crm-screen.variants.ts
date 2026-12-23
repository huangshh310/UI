import { cva } from "class-variance-authority";

export const crmScreenRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[700px] min-h-[560px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const crmStageBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-muted-foreground",
        primary: "bg-info/12 text-info",
        warning: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmIndustryBadgeVariants = cva(
  "box-border inline-flex max-w-full shrink-0 items-center truncate rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-muted-foreground",
        primary: "bg-info/12 text-info",
        warning: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmMonogramVariants = cva(
  "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] text-[10px] font-semibold leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-info/14 text-info",
        warning: "bg-warning/18 text-warning",
        success: "bg-success/14 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmStageDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-muted-foreground",
      primary: "bg-signal",
      warning: "bg-warning",
      success: "bg-success",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export const crmStageBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        neutral: "bg-muted-foreground",
        primary: "bg-primary",
        warning: "bg-warning",
        success: "bg-success",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const crmPipelineCardVariants = cva(
  "box-border inline-flex h-6.5 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-left text-[11px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-signal/10 text-foreground shadow-[0_0_0_1px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const crmViewTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
        true: "bg-secondary/80 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const crmPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const crmSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const crmIconButtonClass =
  "box-border inline-flex size-4.5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmCellButtonClass =
  "group/cell box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
