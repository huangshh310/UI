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
  "inline-flex h-8 min-w-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
);
