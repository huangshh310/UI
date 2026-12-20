/** Progress 的样式定义与默认文案。 */
import type { ProgressLabels, ProgressSize, ProgressTone } from "./progress.types.js";

export const PROGRESS_TONE_CLASS: Record<ProgressTone, string> = {
  default: "bg-primary",
  primary: "bg-primary",
  signal: "bg-signal",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export const PROGRESS_SIZE_CLASS: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
};

export const PROGRESS_INDETERMINATE_CLASS =
  "relative w-2/5 overflow-hidden animate-pulse motion-reduce:animate-none after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-white/35 after:to-transparent";

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_PROGRESS_LABELS: ProgressLabels = {
  progress: "进度",
};
