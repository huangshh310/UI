/** Menubar 的样式定义。 */
import { cva } from "class-variance-authority";

export const menubarVariants = cva(
  "flex w-fit items-center gap-1 rounded-xl border border-solid border-border/70 bg-background p-1 shadow-sm",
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

export const menubarTriggerVariants = cva(
  "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2.5 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-disabled:cursor-not-allowed data-disabled:opacity-50",
);
