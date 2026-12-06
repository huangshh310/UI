"use client";

/**
 * TestimonialCards：前后台错落叠放的客户评价卡片堆，每隔数秒或手动横划飞出顶卡，下一张顺势弹入并亮星。
 */
import { UxElement } from "../ux-element/index.js";
import { TESTIMONIAL_CARDS_SPEC } from "./testimonial-cards.data.js";
import type { TestimonialCardsProps } from "./testimonial-cards.types.js";

export const TestimonialCards = (props: TestimonialCardsProps) => (
  <UxElement spec={TESTIMONIAL_CARDS_SPEC} {...props} />
);
