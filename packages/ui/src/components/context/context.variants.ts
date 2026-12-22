/**
 * Context 的样式定义：紧凑环形微表盘触发器、利落预算浮层与克制中性+品牌蓝色谱。
 */
import { cva } from "class-variance-authority";
import type { ContextSegmentTone } from "./context.types.js";

export const CONTEXT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 克制的中性灰阶分段色谱（高占用由环形与状态文本渐进提示） */
export const CONTEXT_TONE_BAR: Record<ContextSegmentTone, string> = {
  primary: "bg-foreground",
  signal: "bg-palette-blue dark:bg-sky-400",
  success: "bg-palette-green dark:bg-emerald-400",
  warning: "bg-palette-amber dark:bg-amber-400",
};

export const CONTEXT_POPOVER_SURFACE =
  "w-84 origin-(--transform-origin) overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/98 text-popover-foreground shadow-[0_18px_46px_-14px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-(--ui-ease-out) outline-none data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/12 dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.72)]";

export const contextTriggerVariants = cva(
  `inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid font-mono font-medium text-foreground tabular-nums select-none transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) data-popup-open:border-foreground/25 data-popup-open:bg-accent/65 ${CONTEXT_FOCUS_RING}`,
  {
    variants: {
      size: {
        sm: "h-7 px-2.5 text-[11px]",
        md: "h-8 px-3 text-xs",
      },
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] hover:border-foreground/25 hover:bg-accent/45 dark:border-white/12 dark:hover:border-white/22",
        subtle:
          "border-transparent bg-secondary/75 hover:bg-secondary dark:bg-white/[0.08] dark:hover:bg-white/[0.12]",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/25 dark:border-white/12 dark:bg-popover/80",
      },
    },
    defaultVariants: {
      size: "md",
      surface: "default",
    },
  },
);

export const contextInlineVariants = cva(
  "w-full rounded-2xl border border-solid text-card-foreground",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_10px_30px_-18px_rgba(15,23,42,0.15)] dark:border-white/10",
        subtle: "border-border/75 bg-secondary/40 dark:border-white/10 dark:bg-white/[0.03]",
        glass:
          "border-border/80 bg-popover/90 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);
