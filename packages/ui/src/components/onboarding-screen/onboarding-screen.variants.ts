import { cva } from "class-variance-authority";

export const onboardingRootVariants = cva(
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

export const onboardingScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const onboardingStepNavVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      state: {
        active: "border-border bg-card text-foreground",
        completed: "border-border bg-card text-foreground hover:bg-accent",
        pending:
          "border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const onboardingStepBadgeVariants = cva(
  "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold",
  {
    variants: {
      state: {
        active: "bg-primary text-primary-foreground",
        completed: "bg-success/12 text-success",
        pending: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const onboardingOptionCardVariants = cva(
  "box-border flex cursor-pointer appearance-none flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-card text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingSwitchVariants = cva(
  "box-border inline-flex h-6 w-11 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      checked: {
        true: "justify-end border-border bg-primary",
        false: "justify-start border-border bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const onboardingInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingTextareaClass =
  "box-border w-full min-w-0 resize-y rounded-lg border border-border shadow-xs bg-background px-3 py-2 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingPrimaryBtnClass =
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingSecondaryBtnClass =
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
