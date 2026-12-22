import { cva } from "class-variance-authority";

export const onboardingReadyRootVariants = cva(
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

export const onboardingReadyStepBadgeVariants = cva(
  "inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        current: "bg-primary text-primary-foreground",
        upcoming: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "upcoming" },
  },
);

export const onboardingReadyStatusPillVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const onboardingReadyCheckItemVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs",
  {
    variants: {
      status: {
        passed: "border-border bg-background text-foreground",
        warning: "border-border bg-warning/14 text-warning",
        failed: "border-destructive bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const onboardingReadyScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const onboardingReadyCardClass =
  "box-border flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const onboardingReadyEditBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingReadyPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 rounded-xl border-0 bg-primary px-5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const onboardingReadySecondaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
