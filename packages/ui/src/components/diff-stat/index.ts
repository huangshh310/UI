/**
 * DiffStat 组件目录的出口。
 */
export { DiffPreviewCard, deriveLineNumbers } from "./diff-preview-card.js";
export { DiffStatPreview } from "./diff-stat-preview.js";
export { DiffStat, formatDiffCount } from "./diff-stat.js";
export type {
  DiffHunk,
  DiffLine,
  DiffLineType,
  DiffPreviewCardProps,
  DiffStatPreviewProps,
  DiffStatProps,
} from "./diff-stat.types.js";
export {
  DIFF_PREVIEW_DEFAULT_MAX_LINES,
  DIFF_STAT_PREVIEW_CLOSE_DELAY_MS,
  DIFF_STAT_PREVIEW_DELAY_MS,
} from "./diff-stat.variants.js";
