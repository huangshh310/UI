/** Toolbar 的样式定义。 */
import { cva } from "class-variance-authority";

export const toolbarVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-xl border border-solid border-border/70 bg-background p-1 shadow-sm",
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

export const toolbarButtonVariants = cva(
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);
