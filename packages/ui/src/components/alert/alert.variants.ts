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
          "border-transparent bg-info-soft text-foreground [&_[data-slot=alert-icon]]:text-info",
      },
      {
        appearance: ["soft", "banner"],
        variant: "success",
        class:
          "border-transparent bg-success-soft text-foreground [&_[data-slot=alert-icon]]:text-success",
      },
      {
        appearance: ["soft", "banner"],
        variant: "warning",
        class:
          "border-transparent bg-warning-soft text-foreground [&_[data-slot=alert-icon]]:text-warning",
      },
      {
        appearance: ["soft", "banner"],
        variant: "destructive",
        class:
          "border-transparent bg-destructive-soft text-foreground [&_[data-slot=alert-icon]]:text-destructive",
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
        class: "[&_[data-slot=alert-icon]]:bg-info-soft [&_[data-slot=alert-icon]]:text-info",
      },
      {
        appearance: "accent",
        variant: "success",
        class: "[&_[data-slot=alert-icon]]:bg-success-soft [&_[data-slot=alert-icon]]:text-success",
      },
      {
        appearance: "accent",
        variant: "warning",
        class: "[&_[data-slot=alert-icon]]:bg-warning-soft [&_[data-slot=alert-icon]]:text-warning",
      },
      {
        appearance: "accent",
        variant: "destructive",
        class:
          "[&_[data-slot=alert-icon]]:bg-destructive-soft [&_[data-slot=alert-icon]]:text-destructive",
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
