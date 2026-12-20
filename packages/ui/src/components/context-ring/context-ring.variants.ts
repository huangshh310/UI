/**
 * ContextRing 的样式定义。
 */
import { cva } from "class-variance-authority";

export const contextRingToneVariants = cva("shrink-0 -rotate-90", {
  variants: {
    tone: {
      primary: "text-primary",
      warning: "text-warning",
      destructive: "text-destructive",
    },
  },
  defaultVariants: { tone: "primary" },
});

/** 前景弧的过渡：dashoffset 驱动、慢速 ease-out；reduced-motion 直接切换 */
export const CONTEXT_RING_ARC_CLASS =
  "transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-(--ui-ease-out) motion-reduce:transition-none";

/** 触发按钮：负外边距抵消内边距，保持行内布局紧凑 */
export const CONTEXT_RING_TRIGGER_CLASS =
  "-m-1 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1 outline-none transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid";

/** 浮层表面：沿用 popover 组件的浮层质感，宽度按内容自适应 */
export const CONTEXT_RING_POPUP_CLASS =
  "w-max min-w-44 max-w-64 rounded-xl border border-solid border-border/80 bg-popover px-3 py-2.5 text-popover-foreground shadow-[0_12px_32px_-10px_rgba(0,0,0,0.16)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)]";

/** 压缩操作按钮 */
export const CONTEXT_RING_COMPACT_CLASS =
  "mt-1.5 inline-flex h-7 w-full cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/50 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid dark:border-white/10 dark:hover:border-white/20";
