"use client";

/**
 * TestimonialCarousel：带头像进度环的评价轮播器，当前发言人头像放大并随倒计时推进，支持拖拽或点头像跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { TESTIMONIAL_CAROUSEL_SPEC } from "./testimonial-carousel.data.js";
import type { TestimonialCarouselProps } from "./testimonial-carousel.types.js";

export const TestimonialCarousel = (props: TestimonialCarouselProps) => (
  <UxElement spec={TESTIMONIAL_CAROUSEL_SPEC} {...props} />
);
