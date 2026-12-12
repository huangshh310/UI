/**
 * QuoteSelection 组件目录的出口。
 */
export { locateQuote, prefersReducedMotion } from "./locate-quote.js";
export {
  buildTextStream,
  collectTextNodes,
  findQuoteOffsets,
  findQuoteRange,
  foldWithMap,
  rangeFromOffsets,
} from "./quote-search.js";
export { QuoteChip, QuoteSelectionBar, quotePreviewText } from "./quote-selection.js";
export type {
  LocateQuoteOptions,
  QuoteChipProps,
  QuoteSelection,
  QuoteSelectionBarPosition,
  QuoteSelectionBarProps,
  UseQuoteSelectionOptions,
  UseQuoteSelectionResult,
} from "./quote-selection.types.js";
export {
  QUOTE_CHIP_PREVIEW_LENGTH,
  QUOTE_LOCATE_MAX_INPUT_LENGTH,
  QUOTE_MAX_TEXT_LENGTH,
} from "./quote-selection.variants.js";
export { useQuoteSelection } from "./use-quote-selection.js";
