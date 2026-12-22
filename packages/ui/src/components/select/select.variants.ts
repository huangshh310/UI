import { cva } from "class-variance-authority";
import type { SelectLabels } from "./select.types.js";

export const DEFAULT_SELECT_LABELS: SelectLabels = {
  clear: "清空选择",
  selectedCount: (count) => `已选 ${count} 项`,
  clearAll: "清空已选",
  empty: "暂无可选项",
};

export const selectTriggerVariants = cva(
  "group inline-flex w-full cursor-pointer items-center justify-between gap-2 border border-solid font-sans text-foreground select-none transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-transparent bg-card shadow-xs hover:shadow-sm data-popup-open:border-ring",
        filled:
          "border-transparent bg-secondary/80 shadow-none hover:bg-secondary data-popup-open:border-ring data-popup-open:bg-card focus-visible:bg-card",
        elevated:
          "border-transparent bg-card shadow-sm hover:shadow-md data-popup-open:border-ring",
        ghost: "border-transparent bg-transparent hover:bg-accent/70 data-popup-open:bg-accent/80",
      },
      size: {
        sm: "min-h-7 px-2.5 py-1 text-xs",
        md: "min-h-8 px-3 py-1 text-[13px]",
        lg: "min-h-9 px-3.5 py-1.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive data-popup-open:border-destructive focus-visible:border-destructive focus-visible:ring-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
      invalid: false,
    },
  },
);

export const selectPopupVariants = cva(
  "min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden border-0 bg-popover text-popover-foreground shadow-lg outline-none transition-[transform,opacity] duration-(--ui-duration-normal) data-starting-style:-translate-y-1 data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0",
  {
    variants: {
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
      motion: {
        standard: "ease-(--ui-ease-out)",
        spring: "ease-(--ui-ease-out)",
      },
    },
    defaultVariants: {
      radius: "md",
      motion: "standard",
    },
  },
);

export const selectItemVariants = cva(
  "group/item flex cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 font-sans text-[13px] outline-none select-none transition-colors duration-(--ui-duration-instant) data-disabled:pointer-events-none data-disabled:opacity-45",
  {
    variants: {
      tone: {
        default:
          "text-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        signal:
          "text-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:text-info",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export const selectCheckVariants = cva(
  "inline-flex size-4 shrink-0 items-center justify-center transition-transform duration-(--ui-duration-fast)",
  {
    variants: {
      tone: {
        default: "text-foreground",
        signal: "text-info",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export const selectMultiBoxVariants = cva(
  "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-solid border-input bg-transparent transition-colors duration-(--ui-duration-instant)",
  {
    variants: {
      tone: {
        default:
          "group-data-selected/item:border-foreground group-data-selected/item:bg-foreground group-data-selected/item:text-background",
        signal:
          "group-data-selected/item:border-signal group-data-selected/item:bg-signal group-data-selected/item:text-signal-foreground",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export const selectDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: {
      signal: "bg-signal",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground/55",
    },
  },
});
