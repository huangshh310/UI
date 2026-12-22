/**
 * Suggestion 的样式定义：极简发丝质感胶囊、利落灵感卡与垂直追问列表。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { SuggestionsColumns, SuggestionsLabels } from "./suggestion.types.js";

export const SUGGESTION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const SUGGESTIONS_GRID_COLUMNS: Record<SuggestionsColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

export const suggestionPillVariants = cva(
  `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid font-sans font-medium transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-px active:translate-y-0 ${SUGGESTION_FOCUS_RING}`,
  {
    variants: {
      variant: {
        default:
          "border-border/85 bg-card text-foreground shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] hover:border-foreground/25 hover:bg-accent/40 hover:shadow-[0_6px_16px_-8px_rgba(15,23,42,0.18)] dark:border-white/12 dark:hover:border-white/22",
        ghost:
          "border-transparent bg-secondary/75 text-foreground hover:bg-secondary dark:bg-white/[0.08] dark:hover:bg-white/[0.12]",
        signal:
          "border-foreground/15 bg-secondary/90 text-foreground hover:border-foreground/30 hover:bg-accent dark:border-white/15 dark:bg-secondary dark:hover:bg-accent",
      },
      size: {
        sm: "h-7 px-3 text-[11.5px]",
        md: "h-8.5 px-3.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export const suggestionCardVariants = cva(
  `group flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-solid text-left transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-0.5 active:translate-y-0 ${SUGGESTION_FOCUS_RING}`,
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_4px_14px_-10px_rgba(15,23,42,0.14)] hover:border-foreground/22 hover:bg-card hover:shadow-[0_12px_26px_-14px_rgba(15,23,42,0.2)] dark:border-white/10 dark:hover:border-white/20",
        ghost:
          "border-border/75 bg-secondary/45 hover:border-border hover:bg-secondary/75 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/22 hover:bg-popover dark:border-white/12 dark:bg-popover/85 dark:hover:border-white/22",
      },
      size: {
        sm: "p-3.5",
        md: "p-4",
      },
    },
    defaultVariants: {
      surface: "default",
      size: "md",
    },
  },
);

export const suggestionListContainerVariants = cva(
  "flex w-full flex-col divide-y divide-border/75 overflow-hidden rounded-2xl border border-solid font-sans dark:divide-white/10",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10",
        ghost: "border-border/75 bg-transparent dark:border-white/10",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

/** Suggestions 默认文案 */
export const DEFAULT_SUGGESTIONS_LABELS: SuggestionsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无建议",
  allCategory: "全部",
  categoryGroup: "按分类筛选建议",
};
