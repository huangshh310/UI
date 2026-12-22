/** Toast 的样式定义。 */
import type { ToastLabels, ToastPlacement, ToastTone } from "./toast.types.js";

/** 默认文案，可经 ToastProvider 的 labels 覆盖 */
export const DEFAULT_TOAST_LABELS: ToastLabels = {
  close: "关闭通知",
};

export const TOAST_PLACEMENT_CLASS: Record<ToastPlacement, string> = {
  "bottom-right": "right-4 bottom-4 sm:right-6 sm:bottom-6",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6",
  "top-right": "top-4 right-4 sm:top-6 sm:right-6",
  "top-center": "top-4 left-1/2 -translate-x-1/2 sm:top-6",
};

export const TOAST_TONE_BADGE_CLASS: Record<ToastTone, string> = {
  default: "bg-secondary text-muted-foreground",
  signal: "bg-signal/12 text-info dark:bg-signal/22",
  success: "bg-success/12 text-success dark:bg-success/18",
  warning: "bg-warning/14 text-warning dark:bg-warning/18",
  destructive: "bg-destructive/12 text-destructive dark:bg-destructive/18",
};

export const TOAST_CARD_CLASS =
  "flex w-[376px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border border-solid border-border/85 bg-popover/90 px-4 py-3.5 text-popover-foreground shadow-lg backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform] duration-(--ui-duration-fast) ease-(--ui-ease-out) motion-reduce:transition-none data-starting-style:translate-y-2 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 dark:border-foreground/12 dark:bg-popover/88";

export const TOAST_ACTION_CLASS =
  "mt-0.5 h-7 shrink-0 cursor-pointer rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const TOAST_CLOSE_CLASS =
  "mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
