/**
 * ToggleGroup 的样式定义。
 */
import { cva } from "class-variance-authority";

export const toggleGroupVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-lg border border-solid border-border/70 bg-background p-1",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col items-stretch",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export const toggleGroupItemVariants = cva(
  "inline-flex cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-transparent font-sans font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-secondary data-pressed:text-foreground data-pressed:ring-1 data-pressed:ring-foreground/20 data-pressed:ring-inset dark:data-pressed:bg-accent dark:data-pressed:ring-white/20",
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 px-2 text-xs",
        default: "h-9 min-w-9 px-3 text-sm",
        lg: "h-10 min-w-10 px-4 text-sm",
      },
    },
    defaultVariants: { size: "default" },
  },
);
