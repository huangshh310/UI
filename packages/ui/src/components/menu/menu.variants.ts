import { cva } from "class-variance-authority";
import type { MenuLabels } from "./menu.types.js";

export const DEFAULT_MENU_LABELS: MenuLabels = {
  trigger: "打开菜单",
};

export const menuPopupVariants = cva(
  "border-0 bg-popover text-popover-foreground outline-none transition-[opacity,transform] duration-(--ui-duration-fast) ease-(--ui-ease-out) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      surface: {
        default: "min-w-44 rounded-xl p-1 shadow-lg",
        clean: "min-w-[10.5rem] rounded-xl p-1 shadow-lg",
        classic: "min-w-[11.25rem] rounded-[14px] p-1.5 shadow-lg",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuTriggerVariants = cva(
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card px-3 text-[13px] font-medium text-foreground shadow-xs outline-none transition-all duration-(--ui-duration-fast) hover:bg-accent/60 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex cursor-default outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      surface: {
        default:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] data-highlighted:bg-accent",
        clean:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] leading-[1.35] data-highlighted:bg-accent/80",
        classic:
          "min-h-[34px] items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-[13.5px] leading-[1.35] data-highlighted:bg-accent",
      },
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/12",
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
