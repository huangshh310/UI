/**
 * ProgressTracker 的卡片、进度条与步骤状态样式，以及默认文案。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { ProgressTrackerLabels } from "./progress-tracker.types.js";

export const progressTrackerVariants = cva(
  "w-full rounded-2xl border border-solid border-border bg-card p-5 font-sans text-foreground shadow-sm dark:border-white/10",
);

export const PROGRESS_TRACKER_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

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

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_PROGRESS_TRACKER_LABELS: ProgressTrackerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  title: "上手进度",
  allDone: "全部完成",
  count: (done, total) => `${done}/${total}`,
  progress: (title) => `${title}进度`,
  progressValue: (done, total) => `${done} / ${total} 已完成`,
};
