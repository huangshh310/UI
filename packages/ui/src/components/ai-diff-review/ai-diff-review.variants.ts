/**
 * AiDiffReview 视觉变体与默认文案。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AiDiffLineType,
  AiDiffReviewLabels,
  AiDiffReviewTheme,
} from "./ai-diff-review.types.js";

export const diffReviewShellVariants = cva(
  "w-full overflow-hidden rounded-[22px] border border-solid",
  {
    variants: {
      theme: {
        adaptive:
          "border-border/85 bg-card text-card-foreground shadow-[0_14px_36px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
        obsidian:
          "[color-scheme:dark] border-white/12 bg-zinc-950 text-zinc-100 shadow-[0_22px_54px_-22px_rgba(0,0,0,0.85)]",
      },
    },
    defaultVariants: {
      theme: "adaptive",
    },
  },
);

export const DEFAULT_AI_DIFF_REVIEW_LABELS: AiDiffReviewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待审阅变更",
  title: "变更审阅",
  selectAll: "全选",
  deselectAll: "全不选",
  acceptLine: (lineNumber) => `采纳第 ${lineNumber} 行变更`,
  selectedCount: (selected, total) => `已勾选 ${selected} / ${total} 处变更`,
  appliedStatus: "已应用变更",
  apply: (count) => `应用 ${count} 处变更`,
  rejectAll: "放弃",
  reset: "重新审阅",
};

export const DIFF_ROW_STYLE: Record<AiDiffReviewTheme, Record<AiDiffLineType, string>> = {
  obsidian: {
    add: "border-l-2 border-l-emerald-500/80 bg-emerald-500/12 text-emerald-100",
    remove: "border-l-2 border-l-rose-500/80 bg-rose-500/12 text-rose-100",
    context: "border-l-2 border-l-transparent bg-transparent text-zinc-300",
  },
  adaptive: {
    add: "border-l-2 border-l-emerald-500/75 bg-emerald-500/[0.08] text-foreground dark:bg-emerald-500/12",
    remove:
      "border-l-2 border-l-rose-500/75 bg-rose-500/[0.08] text-foreground dark:bg-rose-500/12",
    context: "border-l-2 border-l-transparent bg-transparent text-muted-foreground",
  },
};

export const DIFF_MARKER_STYLE: Record<AiDiffReviewTheme, Record<AiDiffLineType, string>> = {
  obsidian: {
    add: "text-emerald-400",
    remove: "text-rose-400",
    context: "text-zinc-400",
  },
  adaptive: {
    add: "text-emerald-700 dark:text-emerald-400",
    remove: "text-rose-700 dark:text-rose-400",
    context: "text-muted-foreground",
  },
};
