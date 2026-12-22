/**
 * OnboardingWizardBlock 的样式映射。
 */
import type { OnboardingWizardVariant } from "./onboarding-wizard-block.types.js";

export const WIZARD_SURFACE_CLASS: Record<OnboardingWizardVariant, string> = {
  card: "rounded-3xl border border-solid border-border bg-card p-6 shadow-xs",
  embedded: "rounded-2xl bg-card p-5 shadow-none",
  elevated: "rounded-3xl border border-solid border-border bg-card p-6 shadow-md",
};

export const WIZARD_SECONDARY_BUTTON =
  "inline-flex h-8.5 cursor-pointer items-center rounded-xl bg-secondary px-3.5 font-sans text-xs font-medium text-secondary-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

export const WIZARD_PRIMARY_BUTTON =
  "inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-4 font-sans text-xs font-medium text-primary-foreground shadow-xs transition-[background-color,transform] outline-none hover:bg-primary/92 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

export const WIZARD_INPUT =
  "h-9.5 max-w-md rounded-xl border border-solid border-border bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-1 focus:ring-ring focus:ring-inset aria-invalid:border-destructive disabled:opacity-50";
