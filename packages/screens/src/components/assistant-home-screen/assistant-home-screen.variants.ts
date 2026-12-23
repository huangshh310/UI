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
  "flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 py-10 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-8 @[640px]:py-12";

export const assistantHomeComposerTrayClass =
  "box-border flex w-full flex-col rounded-[16px] bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const assistantHomeComposerClass =
  "box-border flex w-full flex-col rounded-[16px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_0.5px_var(--ui-input),0_2px_6px_rgba(0,0,0,0.06)]";

export const assistantHomeToolButtonVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.055] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantHomeModelTriggerClass =
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-foreground/85 transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeModelMenuClass =
  "box-border absolute right-0 top-full z-(--ui-z-dropdown) mt-1.5 w-64 overflow-hidden rounded-xl border-0 bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border/70";

export const assistantHomeSendButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const assistantHomeAppPillVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2 text-[11px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      enabled: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]",
      },
    },
    defaultVariants: { enabled: false },
  },
);

export const assistantHomeSuggestionCardClass =
  "group box-border inline-flex h-8 max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-transparent px-3 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.045] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeCategoryTabVariants = cva(
  "box-border cursor-pointer appearance-none rounded-full border-0 px-2.5 py-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.06] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);
