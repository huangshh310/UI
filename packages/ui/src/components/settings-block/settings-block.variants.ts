/**
 * SettingsBlock 的样式变体。
 */
import { cva } from "class-variance-authority";

export const settingsCardVariants = cva("w-full max-w-3xl border border-solid", {
  variants: {
    variant: {
      default: "border-border/80 bg-card shadow-xs dark:border-white/10",
      elevated:
        "border-border/80 bg-card shadow-lg dark:border-white/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.42)]",
      sectioned:
        "border-border/80 bg-secondary/35 shadow-none dark:border-white/10 dark:bg-background/80",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const settingsSectionVariants = cva("transition-colors", {
  variants: {
    variant: {
      default: "",
      elevated: "",
      sectioned:
        "rounded-2xl border border-solid border-border/80 bg-card shadow-xs dark:border-white/10",
    },
    compact: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { variant: "sectioned", compact: false, class: "p-4" },
    { variant: "sectioned", compact: true, class: "p-3" },
  ],
  defaultVariants: {
    variant: "default",
    compact: false,
  },
});
