/**
 * ProgressTracker 的卡片、进度条与步骤状态样式。
 */
import { cva } from "class-variance-authority";

export const progressTrackerVariants = cva(
  "w-full rounded-2xl border border-solid border-border bg-card p-5 font-sans text-foreground shadow-sm dark:border-white/10",
);

export const PROGRESS_TRACKER_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const progressTrackerBarVariants = cva(
  "h-full rounded-full transition-[width,background-color] duration-(--ui-duration-slow) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
  {
    variants: {
      complete: {
        true: "bg-success",
        false: "bg-info",
      },
    },
    defaultVariants: { complete: false },
  },
);
