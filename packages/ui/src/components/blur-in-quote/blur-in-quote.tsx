"use client";

/**
 * BlurInQuote：名言文字逐词从模糊散景聚拢清晰落位，切换时前句虚化散开而作者名由下方滑入。
 */
import { UxElement } from "../ux-element/index.js";
import { BLUR_IN_QUOTE_SPEC } from "./blur-in-quote.data.js";
import type { BlurInQuoteProps } from "./blur-in-quote.types.js";

export const BlurInQuote = (props: BlurInQuoteProps) => (
  <UxElement spec={BLUR_IN_QUOTE_SPEC} {...props} />
);
