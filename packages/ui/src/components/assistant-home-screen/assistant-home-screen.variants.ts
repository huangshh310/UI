import { cva } from "class-variance-authority";

export const assistantHomeRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full",
        false: "min-h-[600px] overflow-hidden rounded-2xl shadow-sm",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantHomeScrollClass =
  "flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 py-10 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-8 @[640px]:py-14";

export const assistantHomeComposerTrayClass =
  "box-border flex w-full flex-col rounded-[18px] bg-secondary p-1";

export const assistantHomeComposerClass =
  "box-border flex w-full flex-col rounded-[14px] bg-card shadow-xs transition-shadow duration-(--ui-duration-fast) focus-within:shadow-sm focus-within:ring-2 focus-within:ring-ring/25";

export const assistantHomeToolButtonVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground shadow-xs",
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantHomeModelTriggerClass =
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeModelMenuClass =
  "box-border absolute right-0 bottom-full z-(--ui-z-dropdown) mb-2 w-64 overflow-hidden rounded-xl border-0 bg-popover p-1 text-popover-foreground shadow-lg";

export const assistantHomeSendButtonClass =
  "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const assistantHomeAppPillVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2.5 text-[11px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      enabled: {
        true: "bg-card text-foreground shadow-xs",
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { enabled: false },
  },
);

export const assistantHomeSuggestionCardClass =
  "group box-border inline-flex h-8 max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-secondary/75 px-3.5 text-xs font-medium text-foreground transition-all duration-(--ui-duration-fast) outline-none hover:bg-accent hover:shadow-xs focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeCategoryTabVariants = cva(
  "box-border cursor-pointer appearance-none rounded-full border-0 px-2.5 py-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);
