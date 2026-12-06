"use client";

/**
 * WordFillParagraph：初始呈浅灰色的长句随向下滚动从头至尾逐词填充实色，关键词高亮绽放并在读毕后浮现下一步按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { WORD_FILL_PARAGRAPH_SPEC } from "./word-fill-paragraph.data.js";
import type { WordFillParagraphProps } from "./word-fill-paragraph.types.js";

export const WordFillParagraph = (props: WordFillParagraphProps) => (
  <UxElement spec={WORD_FILL_PARAGRAPH_SPEC} {...props} />
);
