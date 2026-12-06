"use client";

/**
 * FaqSection：四项问答组成的页面级折叠区块，切换问题时回答平滑展开且加号竖笔旋转平放为减号。
 */
import { UxElement } from "../ux-element/index.js";
import { FAQ_SECTION_SPEC } from "./faq-section.data.js";
import type { FaqSectionProps } from "./faq-section.types.js";

export const FaqSection = (props: FaqSectionProps) => (
  <UxElement spec={FAQ_SECTION_SPEC} {...props} />
);
