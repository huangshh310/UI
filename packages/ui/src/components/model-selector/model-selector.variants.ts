/**
 * ModelSelector 的样式定义：紧凑触发器变体、悬浮卡片表面、键帽与单层焦点环。
 */
import { cva } from "class-variance-authority";

export const MODEL_SELECTOR_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const MODEL_SELECTOR_POPUP_CLASSES =
  "w-[340px] max-w-[calc(100vw-24px)] origin-(--transform-origin) overflow-hidden rounded-2xl border border-solid border-border/90 bg-popover/98 text-popover-foreground shadow-[0_14px_38px_-10px_rgba(15,23,42,0.16),0_2px_8px_-2px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-(--ui-ease-out) outline-none data-ending-style:-translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 dark:border-white/12 dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.78)]";

export const MODEL_SELECTOR_KEYCAP_CLASSES =
  "inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-solid border-border/90 bg-background px-1 font-mono text-[10.5px] font-medium leading-none text-muted-foreground shadow-[0_1px_0_0_rgba(15,23,42,0.08)] dark:border-white/12 dark:bg-white/[0.06] dark:shadow-[0_1px_0_0_rgba(0,0,0,0.45)]";

export const modelSelectorTriggerVariants = cva(
  `group inline-flex cursor-pointer items-center gap-1.5 border border-solid font-sans font-medium text-foreground select-none transition-[background-color,border-color,transform] duration-(--ui-duration-fast) active:scale-[0.98] data-popup-open:border-foreground/20 data-popup-open:bg-secondary/80 disabled:pointer-events-none disabled:opacity-50 ${MODEL_SELECTOR_FOCUS_RING}`,
  {
    variants: {
      variant: {
        pill: "rounded-full border-border bg-card shadow-xs hover:border-foreground/20 hover:bg-secondary/60 dark:border-white/12 dark:hover:border-white/22",
        ghost:
          "rounded-lg border-transparent bg-transparent hover:bg-secondary/70 data-popup-open:border-border/70 dark:hover:bg-white/[0.08]",
        glass:
          "rounded-full border-border bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/20 dark:border-white/12 dark:bg-popover/80",
      },
      size: {
        sm: "h-7 px-2 text-xs",
        md: "h-8 px-2.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "pill",
      size: "md",
    },
  },
);
