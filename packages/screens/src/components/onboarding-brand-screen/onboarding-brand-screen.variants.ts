import { cva } from "class-variance-authority";

export const onboardingBrandRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingBrandInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border-0 bg-card px-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandTextareaClass =
  "box-border w-full min-w-0 resize-y rounded-lg border-0 bg-card px-3 py-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandSecondaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandAdoptBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandChipClass =
  "box-border inline-flex max-w-full items-center gap-1.5 rounded-[5px] bg-secondary/75 px-2 py-1 text-xs font-medium text-foreground";

export const onboardingBrandPreviewCardClass =
  "box-border flex w-full max-w-md flex-col gap-4 rounded-xl bg-card p-5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]";
