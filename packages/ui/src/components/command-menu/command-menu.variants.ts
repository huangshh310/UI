/**
 * CommandMenu 的样式定义：支持默认磨砂弹窗、Clean 单层卡片与 Classic 外托盘嵌卡三种表面。
 */
import { cva } from "class-variance-authority";

export const commandMenuTriggerVariants = cva([
  "inline-flex h-9 w-full max-w-xs cursor-pointer items-center justify-between gap-3 rounded-xl border border-solid border-border/85 bg-background px-3 font-sans text-sm text-muted-foreground outline-none",
  "shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,background-color,color,box-shadow] duration-(--ui-duration-fast)",
  "hover:border-foreground/22 hover:bg-card hover:text-foreground",
  "focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
  "dark:border-white/12 dark:bg-card/90 dark:hover:border-white/22 dark:hover:bg-card",
]);

export const commandMenuSurfaceVariants = cva(
  "overflow-hidden text-popover-foreground outline-none",
  {
    variants: {
      surface: {
        default: [
          "rounded-2xl border border-solid border-border/80 bg-popover/96 backdrop-blur-xl",
          "shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18),0_4px_16px_-4px_rgba(0,0,0,0.06)]",
          "dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78)]",
        ],
        clean: [
          "rounded-xl border border-solid border-border/80 bg-popover",
          "shadow-[0_12px_28px_-10px_rgba(0,0,0,0.16),0_1px_2px_0_rgba(0,0,0,0.05)]",
          "dark:border-white/12 dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.7)]",
        ],
        classic: [
          "rounded-[20px] border border-solid border-border/85 bg-muted/90 p-1",
          "shadow-[0_14px_34px_-10px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(0,0,0,0.04)]",
          "dark:border-white/12 dark:shadow-[0_22px_52px_-12px_rgba(0,0,0,0.72)]",
        ],
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const commandMenuInlineVariants = cva("w-full", {
  variants: {
    size: {
      sm: "max-w-md",
      md: "max-w-[37.5rem]",
      lg: "max-w-xl",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const commandMenuDialogVariants = cva(
  "fixed top-[15vh] right-auto bottom-auto left-1/2 z-(--ui-z-modal) m-0 w-[calc(100vw-2rem)] -translate-x-1/2 p-0",
  {
    variants: {
      size: {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const commandMenuItemVariants = cva(
  [
    "group/cmd flex cursor-pointer items-center justify-between gap-3 outline-none select-none",
    "transition-[background-color,color,transform] duration-(--ui-duration-instant) active:scale-[0.99]",
    "data-[highlighted]:bg-accent/90 data-[highlighted]:text-accent-foreground dark:data-[highlighted]:bg-white/10",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
    "[&_mark]:rounded [&_mark]:bg-signal/15 [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-foreground [&_mark]:dark:bg-signal/25 [&_mark]:dark:text-info",
  ],
  {
    variants: {
      surface: {
        default: "rounded-lg px-2.5 py-2 text-sm text-foreground",
        clean: "min-h-9 rounded-md px-2 py-1.5 text-[13px] text-foreground",
        classic: "min-h-10 rounded-[10px] px-2.5 py-1.5 text-[13.5px] text-foreground",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const commandMenuKbdVariants = cva(
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-solid px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-secondary/75 shadow-[0_1px_0_rgba(0,0,0,0.05)] dark:border-white/12 dark:bg-white/7 dark:shadow-[0_1px_0_rgba(0,0,0,0.35)]",
        clean: "rounded-[5px] border-border/80 bg-transparent dark:border-white/14",
        classic:
          "border-border/85 bg-card shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:border-white/14 dark:bg-muted dark:shadow-[0_1px_0_rgba(0,0,0,0.4)]",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);
