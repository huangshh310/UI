import { cva } from "class-variance-authority";

export const crmScreenRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-background text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[700px] min-h-[560px] rounded-2xl shadow-sm",
        true: "h-full min-h-[560px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const crmStageBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-muted-foreground",
        primary: "bg-info/12 text-info",
        warning: "bg-warning/14 text-warning",
        success: "bg-success/12 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmStageDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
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
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-2 rounded-full border-0 px-3 text-left text-xs transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card text-foreground shadow-xs hover:bg-accent",
        true: "bg-card text-foreground shadow-sm ring-1 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const crmViewTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border-0 px-2.5 text-xs font-medium transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "bg-card text-foreground shadow-xs",
      },
    },
    defaultVariants: { active: false },
  },
);

export const crmPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const crmSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const crmIconButtonClass =
  "box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmInputClass =
  "box-border h-8 rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmSelectClass =
  "box-border h-8 cursor-pointer rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmCellButtonClass =
  "group/cell box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
