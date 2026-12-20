/**
 * Rating 的默认文案与数值格式。
 */
import type { RatingLabels } from "./rating.types.js";

export const DEFAULT_RATING_LABELS: RatingLabels = {
  label: "评分",
  valueText: (value, max) => `${value} / ${max}`,
};

/** 尾部数值文本的默认格式：一位小数 */
export const formatRatingValue = (value: number) => value.toFixed(1);
