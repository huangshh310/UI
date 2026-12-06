/** Meter 的样式定义。 */
import { cva } from "class-variance-authority";

export const meterIndicatorVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "bg-primary",
        success: "bg-emerald-600 dark:bg-emerald-400",
        warning: "bg-amber-500 dark:bg-amber-400",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);
