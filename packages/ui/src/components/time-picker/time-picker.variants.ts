/**
 * TimePicker 的样式定义：发丝触发器、scroll-snap 滚动列与毛玻璃浮层。
 * 触发器体系与 DatePicker 对齐（variant / size / radius / invalid）。
 */
import { cva } from "class-variance-authority";

export const timePickerTriggerVariants = cva(
  "group inline-flex w-full cursor-text items-center justify-between gap-2.5 border border-solid font-sans text-foreground transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-popup-open:border-ring",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-card shadow-xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary data-popup-open:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-sm hover:border-foreground/20 dark:border-white/12",
      },
      size: {
        sm: "h-8.5 px-2.5 text-xs",
        md: "h-9.5 px-3 text-sm",
        lg: "h-11 px-3.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive data-popup-open:border-destructive focus-visible:border-destructive focus-visible:ring-destructive dark:border-destructive dark:hover:border-destructive",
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

export const timePickerPopupVariants = cva(
  "origin-(--transform-origin) overflow-hidden border border-solid border-border/80 bg-popover/96 text-popover-foreground shadow-lg outline-none backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:bg-popover/95",
  {
    variants: {
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
    },
    defaultVariants: {
      radius: "md",
    },
  },
);

/** 滚动列：scroll-snap 吸附，隐藏滚动条 */
export const timePickerColumnVariants = cva(
  "flex h-40 w-14 flex-col gap-0.5 overflow-y-auto overscroll-contain scroll-smooth py-16 [scrollbar-width:none] snap-y snap-proximity motion-reduce:scroll-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-none [&::-webkit-scrollbar]:hidden",
);

export const timePickerOptionVariants = cva(
  "flex h-8 shrink-0 cursor-pointer snap-center items-center justify-center rounded-md font-mono text-[13px] tabular-nums transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "bg-secondary font-medium text-foreground dark:bg-accent",
        false: "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
      },
      disabled: {
        true: "pointer-events-none opacity-35",
        false: "",
      },
    },
    defaultVariants: {
      selected: false,
      disabled: false,
    },
  },
);
