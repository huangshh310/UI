/**
 * Stepper 的样式定义：指示器圆环、连接线、横向/纵向布局与状态着色。
 */
import { cva } from "class-variance-authority";

export const stepperRootVariants = cva("flex", {
  variants: {
    orientation: {
      horizontal: "w-full flex-row flex-wrap items-start",
      vertical: "w-full flex-col",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

export const stepperItemVariants = cva("flex font-sans", {
  variants: {
    orientation: {
      horizontal: "grow flex-row items-start gap-2.5 last:grow-0",
      vertical: "w-full flex-col gap-1.5",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

export const STEPPER_TRIGGER_CLASS =
  "group flex appearance-none items-start gap-2.5 rounded-lg border-0 bg-transparent p-1 text-left font-sans outline-none transition-colors duration-(--ui-duration-fast) not-disabled:cursor-pointer not-disabled:hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const stepperIndicatorVariants = cva(
  "flex size-6 shrink-0 items-center justify-center rounded-full border border-solid font-sans text-xs leading-none font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      state: {
        completed: "border-transparent bg-primary text-primary-foreground",
        active: "border-primary bg-card text-foreground ring-2 ring-primary/12",
        pending: "border-border bg-card text-muted-foreground",
      },
    },
    defaultVariants: {
      state: "pending",
    },
  },
);

export const STEPPER_TITLE_CLASS =
  "text-[13px] leading-6 font-medium whitespace-nowrap text-foreground group-data-[pending]:font-normal group-data-[pending]:text-muted-foreground";

export const STEPPER_DESCRIPTION_CLASS = "text-xs leading-5 text-muted-foreground";

export const stepperSeparatorVariants = cva(
  "block shrink-0 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      orientation: {
        horizontal: "mt-4 h-px min-w-4 flex-1",
        vertical: "ms-4 min-h-6 w-px flex-1",
      },
      completed: {
        true: "bg-primary/80",
        false: "bg-border",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
      completed: false,
    },
  },
);

export const STEPPER_CONTENT_CLASS = "w-full text-sm text-foreground";
