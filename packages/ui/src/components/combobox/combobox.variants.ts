/**
 * Combobox 的样式定义：极简 1px 发丝边框质感，支持单选输入、多选芯片与 Clean / Classic 双表面。
 */
import { cva } from "class-variance-authority";

export const comboboxGroupVariants = cva(
  "group relative flex w-full items-center gap-1.5 border border-solid font-sans transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 dark:border-white/12 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.5)]",
      },
      size: {
        sm: "min-h-8 px-2.5 py-1 text-xs",
        md: "min-h-9.5 px-3 py-1.5 text-sm",
        lg: "min-h-11 px-3.5 py-2 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive dark:border-destructive dark:hover:border-destructive",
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

export const comboboxPopupVariants = cva(
  "@container/cbx min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden border border-solid text-popover-foreground outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0",
  {
    variants: {
      surface: {
        default:
          "border-border/80 bg-popover/96 backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        clean:
          "border-border/85 bg-popover shadow-[0_12px_28px_-10px_rgba(0,0,0,0.16),0_1px_2px_0_rgba(0,0,0,0.05)] dark:border-white/12 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        classic:
          "border-border/85 bg-muted/95 p-1 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.16),0_2px_6px_-1px_rgba(0,0,0,0.05)] dark:border-white/12 dark:shadow-[0_20px_44px_-10px_rgba(0,0,0,0.7)]",
      },
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
    },
    compoundVariants: [
      {
        surface: "classic",
        className: "rounded-[18px]",
      },
    ],
    defaultVariants: {
      surface: "default",
      radius: "md",
    },
  },
);

export const comboboxItemVariants = cva(
  "group/item flex cursor-pointer items-center justify-between gap-2.5 font-sans text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
  {
    variants: {
      surface: {
        default: "rounded-lg px-2.5 py-1.5 text-sm",
        clean: "min-h-8 rounded-md px-2 py-1 text-[13px]",
        classic: "min-h-9 rounded-[9px] px-2.5 py-1.5 text-[13px]",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const comboboxDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: {
      signal: "bg-signal",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground/55",
    },
  },
});
