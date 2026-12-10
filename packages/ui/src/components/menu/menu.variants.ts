/** Menu 的样式定义。 */
import { cva } from "class-variance-authority";

export const menuPopupVariants = cva(
  "min-w-44 rounded-xl border border-solid border-border/80 bg-popover p-1 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const menuTriggerVariants = cva(
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) ring-1 ring-border/70 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex min-h-8 cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
  {
    variants: {
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "text-foreground",
      },
    },
    defaultVariants: { destructive: false },
  },
);

/** 行首 16px 指示槽：勾选/单选指示器与行首图标共用，保证 label 对齐网格 */
export const menuItemSlotVariants = cva(
  "flex size-4 shrink-0 items-center justify-center text-muted-foreground",
);

export const menuItemLabelVariants = cva("flex-1 truncate");

export const menuShortcutVariants = cva("ms-auto ps-3 font-mono text-[11px] text-muted-foreground");

export const menuGroupLabelVariants = cva(
  "px-2 ps-8 py-1.5 font-sans text-xs font-medium text-muted-foreground select-none",
);

export const menuSeparatorVariants = cva("mx-1 my-1 h-px border-0 bg-border");
