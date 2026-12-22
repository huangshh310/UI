import { cva } from "class-variance-authority";

export const onboardingToneRootVariants = cva(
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

export const onboardingToneStepBadgeVariants = cva(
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

export const onboardingToneChoiceCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const onboardingToneSegmentVariants = cva(
  "box-border flex flex-1 cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingToneHandoffRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const onboardingToneBubbleVariants = cva(
  "box-border max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto bg-primary text-primary-foreground",
        assistant: "mr-auto border border-border bg-card text-foreground",
      },
    },
    defaultVariants: { role: "assistant" },
  },
);

export const onboardingToneScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const onboardingToneChatScrollClass =
  "flex min-h-[260px] flex-1 flex-col gap-3 overflow-y-auto bg-background p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const onboardingToneCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const onboardingToneInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingTonePrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const onboardingToneSecondaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const onboardingTonePromptChipClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
