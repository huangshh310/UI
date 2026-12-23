import { cva } from "class-variance-authority";

export const onboardingReadyRootVariants = cva(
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

export const onboardingReadyStepBadgeVariants = cva(
  "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] font-mono text-[10px] font-semibold",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        current: "bg-primary text-primary-foreground",
        upcoming: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "upcoming" },
  },
);

export const onboardingReadyStatusPillVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const onboardingReadyCheckItemVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-xl border-0 px-3 py-2.5 text-xs",
  {
    variants: {
      status: {
        passed: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        warning: "bg-warning/12 text-warning shadow-[0_0_0_0.5px_var(--ui-border)]",
        failed: "bg-destructive/12 text-destructive shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const onboardingReadyScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card p-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:p-8";

export const onboardingReadyCardClass =
  "box-border flex min-w-0 flex-col justify-between gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]";

export const onboardingReadyEditBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingReadyPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const onboardingReadySecondaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
