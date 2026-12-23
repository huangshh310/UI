import { cva } from "class-variance-authority";

export const kanbanBoardRootVariants = cva(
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

export const kanbanPriorityBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      priority: {
        urgent: "bg-destructive/12 text-destructive",
        high: "bg-warning/14 text-warning",
        medium: "bg-info/12 text-info",
        low: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { priority: "medium" },
  },
);

export const kanbanColumnDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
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

export const kanbanColumnShellVariants = cva(
  "box-border flex w-[276px] shrink-0 flex-col rounded-xl border-0 p-2 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      dropTarget: {
        false: "bg-secondary/45",
        true: "bg-signal/8 ring-1 ring-signal",
      },
    },
    defaultVariants: { dropTarget: false },
  },
);

export const kanbanIssueCardVariants = cva(
  "group/card box-border flex flex-col gap-2 rounded-lg border-0 bg-card p-3 transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-xs",
        true: "shadow-[0_0_0_0.5px_var(--ui-border)] ring-1 ring-signal",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const kanbanFilterChipVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-full border-0 px-2.5 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const kanbanViewSegmentVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:text-foreground",
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const kanbanPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const kanbanSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const kanbanIconButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";

export const kanbanInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const kanbanSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const kanbanScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
