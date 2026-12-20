/**
 * DiffStat 的样式定义：增删数字微件、预览卡骨架与 diff 行着色。
 * 增删配色与 AiDiffReview 一致（emerald/rose 调色板色，浅深双主题各自保证对比度）。
 */
import { cva } from "class-variance-authority";
import type { DiffLineType, DiffStatLabels } from "./diff-stat.types.js";

/** 默认文案 */
export const DEFAULT_DIFF_STAT_LABELS: DiffStatLabels = {
  summary: (added, removed) => `新增 ${added} 行，删除 ${removed} 行`,
  more: (hidden) => `其余 ${hidden} 行省略，打开完整 diff 查看`,
  empty: "暂无变更内容",
};

/** 悬浮预览的默认打开意图延迟（毫秒） */
export const DIFF_STAT_PREVIEW_DELAY_MS = 300;
/** 指针移出后的默认关闭宽限（毫秒），便于移入浮层查看 */
export const DIFF_STAT_PREVIEW_CLOSE_DELAY_MS = 300;
/** 预览卡正文的默认行数预算 */
export const DIFF_PREVIEW_DEFAULT_MAX_LINES = 14;
/** 预览卡宽度（px），紧凑到可嵌入任意浮层 */
export const DIFF_PREVIEW_WIDTH_PX = 460;

/** 行内统计微件容器：紧凑、等宽数字、不换行（间距对齐 synara 的 gap-1） */
export const diffStatVariants = cva(
  "inline-flex items-baseline gap-1 whitespace-nowrap font-mono font-medium tabular-nums leading-none",
  {
    variants: {
      size: {
        sm: "text-[11px]",
        md: "text-xs",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export const DIFF_STAT_ADDED_CLASS = "text-emerald-700 dark:text-emerald-400";
export const DIFF_STAT_REMOVED_CLASS = "text-rose-700 dark:text-rose-400";

/** 预览卡外壳：固定紧凑宽度，内容高度自适应但不超过视口友好区间 */
export const DIFF_PREVIEW_CARD_CLASS =
  "w-[460px] max-w-[calc(100vw-2rem)] overflow-hidden font-sans";

/** 预览卡头部：文件名与统计一行排开 */
export const DIFF_PREVIEW_HEADER_CLASS =
  "flex items-center gap-2 border-0 border-b border-solid border-border/70 px-3 py-2 dark:border-white/10";

/** 预览卡正文滚动区：超高时可滚动，可键盘聚焦 */
export const DIFF_PREVIEW_SCROLL_CLASS =
  "max-h-[232px] overflow-auto overscroll-contain outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** diff 行基础排版：行号 + 标记 + 代码，整行等宽字体 */
export const DIFF_PREVIEW_ROW_BASE_CLASS = "flex items-stretch font-mono text-[11px] leading-5";

/** 行底色与左侧色条，按行类型着色（与 AiDiffReview 的 adaptive 主题同源） */
export const DIFF_PREVIEW_ROW_STYLE: Record<DiffLineType, string> = {
  add: "border-l-2 border-l-emerald-500/75 bg-emerald-500/[0.08] text-foreground dark:bg-emerald-500/12",
  remove: "border-l-2 border-l-rose-500/75 bg-rose-500/[0.08] text-foreground dark:bg-rose-500/12",
  context: "border-l-2 border-l-transparent bg-transparent text-muted-foreground",
};

/** 类型标记（+/-/空格）的前景色 */
export const DIFF_PREVIEW_MARKER_STYLE: Record<DiffLineType, string> = {
  add: "text-emerald-700 dark:text-emerald-400",
  remove: "text-rose-700 dark:text-rose-400",
  context: "text-muted-foreground/60",
};

/** 行号槽位：右对齐、等宽、不可选中 */
export const DIFF_PREVIEW_LINENO_CLASS =
  "w-8 shrink-0 select-none pr-1.5 text-right text-[10px] leading-5 text-muted-foreground/70 tabular-nums";

/** hunk 分隔行 */
export const DIFF_PREVIEW_HUNK_GAP_CLASS =
  "border-0 border-t border-b border-solid border-border/60 bg-muted/60 px-3 py-0.5 text-center text-[10px] tracking-[0.3em] text-muted-foreground select-none dark:border-white/10";

/** 省略摘要行 */
export const DIFF_PREVIEW_MORE_CLASS =
  "px-3 py-1.5 text-center font-mono text-[10px] text-muted-foreground";
