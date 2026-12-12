/**
 * ChangeSummary 的样式变体与好坏语义色调映射。
 */
import { cva } from "class-variance-authority";
import type { ChangeSummaryIntent } from "./change-summary.types.js";

export const changeSummaryVariants = cva(
  "w-full rounded-2xl border border-solid border-border/75 bg-card font-sans text-foreground shadow-sm dark:border-white/10",
  {
    variants: {
      density: {
        default: "",
        compact: "",
      },
    },
    defaultVariants: {
      density: "default",
    },
  },
);

/** 趋势着色：按好坏语义而非方向；背景柔和的圆形箭头托底 */
export const CHANGE_SUMMARY_TONE_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
  negative: "bg-rose-500/12 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
  neutral: "bg-muted text-muted-foreground",
};

/** 百分比文字颜色（与箭头托底同色系，无背景） */
export const CHANGE_SUMMARY_PCT_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "text-emerald-700 dark:text-emerald-300",
  negative: "text-rose-700 dark:text-rose-300",
  neutral: "text-muted-foreground",
};

/** 走势柱使用的中性色，避免与语义色争夺注意力 */
export const CHANGE_SUMMARY_SPARK_CLASS =
  "bg-foreground/18 group-hover/metric:bg-foreground/28 dark:bg-foreground/22 dark:group-hover/metric:bg-foreground/32";

export const CHANGE_SUMMARY_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
