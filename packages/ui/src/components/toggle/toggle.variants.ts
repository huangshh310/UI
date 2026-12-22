/**
 * Toggle 的样式定义。
 */
import { cva } from "class-variance-authority";

export const toggleVariants = cva(
  "inline-flex cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg font-sans font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-secondary data-pressed:text-foreground data-pressed:shadow-xs",
  {
    variants: {
      variant: {
        default: "border-0 bg-transparent",
        outline: "border border-transparent bg-card shadow-xs hover:shadow-sm",
      },
      size: {
        sm: "h-7 min-w-7 px-2 text-xs",
        default: "h-8 min-w-8 px-2.5 text-[13px]",
        lg: "h-9 min-w-9 px-3.5 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
