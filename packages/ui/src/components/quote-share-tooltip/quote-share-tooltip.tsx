"use client";

/**
 * QuoteShareTooltip：文章划词高亮与引用工具气泡，选中句子后上方弹出操作栏，支持涂色永久高亮或一键复制引用文本。
 */
import { UxElement } from "../ux-element/index.js";
import { QUOTE_SHARE_TOOLTIP_SPEC } from "./quote-share-tooltip.data.js";
import type { QuoteShareTooltipProps } from "./quote-share-tooltip.types.js";

export const QuoteShareTooltip = (props: QuoteShareTooltipProps) => (
  <UxElement spec={QUOTE_SHARE_TOOLTIP_SPEC} {...props} />
);
