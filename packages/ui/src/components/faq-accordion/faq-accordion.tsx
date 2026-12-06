"use client";

/**
 * FaqAccordion：手风琴式常见问题面板，点击问题时展开回答并将加号平滑旋转为减号，保持单项展开。
 */
import { UxElement } from "../ux-element/index.js";
import { FAQ_ACCORDION_SPEC } from "./faq-accordion.data.js";
import type { FaqAccordionProps } from "./faq-accordion.types.js";

export const FaqAccordion = (props: FaqAccordionProps) => (
  <UxElement spec={FAQ_ACCORDION_SPEC} {...props} />
);
