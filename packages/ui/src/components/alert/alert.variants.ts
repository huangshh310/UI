import { cva } from "class-variance-authority";
import type { AlertLabels } from "./alert.types.js";

export const alertVariants = cva(
  "relative flex items-start gap-3 border border-solid px-4 py-3.5 text-sm transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      appearance: {
        soft: "rounded-xl shadow-xs",
        accent:
          "rounded-xl border-border/90 bg-card text-foreground shadow-xs [&_[data-slot=alert-icon]]:mt-0 [&_[data-slot=alert-icon]]:rounded-lg [&_[data-slot=alert-icon]]:p-1.5",
        solid: "rounded-xl shadow-sm [&_[data-slot=alert-icon]]:text-current",
        banner: "rounded-none border-x-0 border-y py-3 shadow-none",
      },
      variant: {
        neutral: "",
        info: "",
        success: "",
        warning: "",
        destructive: "",
      },
    },
    compoundVariants: [
      // soft 与 banner 共用低饱和语义底色
      {
        appearance: ["soft", "banner"],
        variant: "neutral",
        class:
          "border-border bg-card text-foreground [&_[data-slot=alert-icon]]:text-muted-foreground",
      },
      {
        appearance: ["soft", "banner"],
        variant: "info",
        class:
          "border-transparent bg-signal/8 text-foreground [&_[data-slot=alert-icon]]:text-info dark:bg-signal/16",
      },
      {
        appearance: ["soft", "banner"],
        variant: "success",
        class:
          "border-transparent bg-success/10 text-foreground [&_[data-slot=alert-icon]]:text-success dark:bg-success/14",
      },
      {
        appearance: ["soft", "banner"],
        variant: "warning",
        class:
          "border-transparent bg-warning/12 text-foreground [&_[data-slot=alert-icon]]:text-warning dark:bg-warning/15",
      },
      {
        appearance: ["soft", "banner"],
        variant: "destructive",
        class:
          "border-transparent bg-destructive/8 text-foreground [&_[data-slot=alert-icon]]:text-destructive dark:bg-destructive/14",
      },
      // accent：干净卡片底配小型语义图标底衬
      {
        appearance: "accent",
        variant: "neutral",
        class:
          "[&_[data-slot=alert-icon]]:bg-secondary [&_[data-slot=alert-icon]]:text-foreground/75",
      },
      {
        appearance: "accent",
        variant: "info",
        class:
          "[&_[data-slot=alert-icon]]:bg-signal/10 dark:[&_[data-slot=alert-icon]]:bg-signal/18 [&_[data-slot=alert-icon]]:text-info",
      },
      {
        appearance: "accent",
        variant: "success",
        class:
          "[&_[data-slot=alert-icon]]:bg-success/10 dark:[&_[data-slot=alert-icon]]:bg-success/16 [&_[data-slot=alert-icon]]:text-success",
      },
      {
        appearance: "accent",
        variant: "warning",
        class:
          "[&_[data-slot=alert-icon]]:bg-warning/12 dark:[&_[data-slot=alert-icon]]:bg-warning/16 [&_[data-slot=alert-icon]]:text-warning",
      },
      {
        appearance: "accent",
        variant: "destructive",
        class:
          "[&_[data-slot=alert-icon]]:bg-destructive/10 dark:[&_[data-slot=alert-icon]]:bg-destructive/16 [&_[data-slot=alert-icon]]:text-destructive",
      },
      // solid：实色高强调，双主题满足 WCAG AA 对比度
      {
        appearance: "solid",
        variant: "neutral",
        class: "border-primary bg-primary text-primary-foreground",
      },
      {
        appearance: "solid",
        variant: "info",
        class: "border-signal bg-signal text-signal-foreground",
      },
      {
        appearance: "solid",
        variant: "success",
        class: "border-success bg-success text-success-foreground",
      },
      {
        appearance: "solid",
        variant: "warning",
        class: "border-warning bg-warning text-warning-foreground",
      },
      {
        appearance: "solid",
        variant: "destructive",
        class: "border-destructive bg-destructive text-destructive-foreground",
      },
    ],
    defaultVariants: {
      appearance: "soft",
      variant: "info",
    },
  },
);

export const DEFAULT_ALERT_LABELS: AlertLabels = {
  dismiss: "关闭提示",
};
