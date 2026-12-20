/** Menu 的样式定义。 */
import { cva } from "class-variance-authority";
import type { MenuLabels } from "./menu.types.js";

/** Menu 的默认文案 */
export const DEFAULT_MENU_LABELS: MenuLabels = {
  trigger: "打开菜单",
};

export const menuPopupVariants = cva(
  "border border-solid bg-popover text-popover-foreground outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      surface: {
        default:
          "min-w-44 rounded-xl border-border/80 p-1 shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
        clean:
          "min-w-[10.5rem] rounded-xl border-border/80 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(0,0,0,0.06)] dark:border-white/10 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        classic:
          "min-w-[11.25rem] rounded-[14px] border-border p-1.5 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.2),0_4px_12px_-2px_rgba(0,0,0,0.08)] dark:border-white/12 dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.78)]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuTriggerVariants = cva(
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) ring-1 ring-border/70 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex cursor-default outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      surface: {
        default:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-sm data-highlighted:bg-accent",
        clean:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] leading-[1.35] data-highlighted:bg-accent/80",
        classic:
          "min-h-[34px] items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-[13.5px] leading-[1.35] data-highlighted:bg-accent",
      },
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "text-foreground",
      },
      rich: {
        true: "min-h-11 items-start py-2",
        false: "",
      },
    },
    defaultVariants: { surface: "default", destructive: false, rich: false },
  },
);

/** 行首 16px 指示槽：勾选/单选指示器与行首图标共用，保证 label 对齐网格 */
export const menuItemSlotVariants = cva("flex size-4 shrink-0 items-center justify-center", {
  variants: {
    destructive: {
      true: "text-destructive",
      false: "text-muted-foreground",
    },
    rich: {
      true: "mt-0.5",
      false: "",
    },
  },
  defaultVariants: { destructive: false, rich: false },
});

export const menuItemLabelVariants = cva("min-w-0 flex-1 truncate");

export const menuItemDescriptionVariants = cva(
  "block truncate text-xs leading-[1.35] text-muted-foreground",
);

export const menuShortcutVariants = cva("ms-auto ps-3 text-muted-foreground tabular-nums", {
  variants: {
    surface: {
      default: "font-mono text-[11px]",
      clean: "font-sans text-[11.5px] tracking-[0.02em]",
      classic: "font-sans text-xs tracking-[0.02em]",
    },
  },
  defaultVariants: { surface: "default" },
});

export const menuTitleVariants = cva(
  "select-none font-medium tracking-[0.02em] text-muted-foreground",
  {
    variants: {
      surface: {
        default: "px-2 py-1.5 text-xs",
        clean: "px-2 pt-1.5 pb-1 text-[11px]",
        classic: "px-2.5 pt-1.5 pb-1 text-[11.5px]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuHeaderVariants = cva("mb-1 border-b border-border/70 px-2.5 py-2");

export const menuEmptyVariants = cva("px-2.5 py-3 text-center text-xs text-muted-foreground");

export const menuGroupLabelVariants = cva(
  "font-sans text-xs font-medium text-muted-foreground select-none",
  {
    variants: {
      surface: {
        default: "px-2 ps-8 py-1.5",
        clean: "px-2 pt-1.5 pb-1 text-[11px]",
        classic: "px-2.5 pt-1.5 pb-1 text-[11.5px]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuSeparatorVariants = cva("h-px border-0 bg-border", {
  variants: {
    surface: {
      default: "mx-1 my-1",
      clean: "mx-1.5 my-1 bg-border/80",
      classic: "mx-1.5 my-1.5",
    },
  },
  defaultVariants: { surface: "default" },
});
