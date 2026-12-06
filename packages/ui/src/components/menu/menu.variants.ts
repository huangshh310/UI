/** Menu 的样式定义。 */
import { cva } from "class-variance-authority";

export const menuPopupVariants = cva(
  "z-(--ui-z-popover) min-w-44 rounded-xl border border-solid border-border/80 bg-popover p-1 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const menuTriggerVariants = cva(
  "inline-flex h-9 items-center justify-center rounded-lg border border-solid border-border/70 bg-background px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex min-h-8 cursor-default select-none items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm text-foreground outline-none data-highlighted:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "",
      },
    },
    defaultVariants: { destructive: false },
  },
);
