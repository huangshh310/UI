/**
 * TriggerMenu 样式变体定义：仅使用 --ui-* 设计 Token 静态类名。
 */
import { cva } from "class-variance-authority";
import type { TriggerMenuLabels } from "./trigger-menu.types.js";

export const DEFAULT_TRIGGER_MENU_LABELS: TriggerMenuLabels = {
  empty: "没有匹配项",
  input: "触发式输入框",
  placeholder: "键入 @ 引用文件或 / 调用指令…",
};

export const triggerFieldVariants = cva(
  "w-full rounded-2xl border border-solid border-border/90 bg-card px-4 py-3 font-sans text-sm text-foreground shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] transition-[border-color,box-shadow] duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive dark:border-white/12",
  {
    variants: {
      multiline: {
        true: "min-h-22 resize-y leading-relaxed",
        false: "h-10",
      },
    },
    defaultVariants: {
      multiline: true,
    },
  },
);

export const TRIGGER_POPUP_CLASS =
  "z-(--ui-z-popover) min-w-60 max-w-xs overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-1.5 text-popover-foreground shadow-[0_18px_46px_-14px_rgba(15,23,42,0.2),0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-xl outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-[starting-style]:scale-98 data-[starting-style]:opacity-0 data-[ending-style]:scale-98 data-[ending-style]:opacity-0 dark:border-white/12 dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.75)]";

export const TRIGGER_LIST_CLASS = "flex max-h-60 flex-col gap-0.5 overflow-y-auto outline-none";

export const TRIGGER_ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 font-sans text-xs text-popover-foreground transition-colors outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45";

export const TRIGGER_EMPTY_CLASS =
  "px-3 py-4 text-center font-sans text-xs text-muted-foreground empty:hidden";

export const TRIGGER_GROUP_HEADER_CLASS =
  "px-2.5 pt-1.5 pb-1 font-mono text-[10px] font-medium tracking-wide text-muted-foreground uppercase";
