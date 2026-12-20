/**
 * QuoteSelection 的默认文案。
 */
import type { QuoteChipLabels, QuoteSelectionBarLabels } from "./quote-selection.types.js";

export const DEFAULT_QUOTE_SELECTION_BAR_LABELS: QuoteSelectionBarLabels = {
  toolbar: "划词引用操作",
  quote: "引用",
};

export const DEFAULT_QUOTE_CHIP_LABELS: QuoteChipLabels = {
  locate: (preview) => `跳到原文：${preview}`,
  remove: "移除引用",
};
