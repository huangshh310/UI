"use client";

/**
 * TestimonialColumns：上下边缘柔和渐隐的双列反向滚动评价墙，悬停任意一列可单独暂停并轻微抬起目标卡片。
 */
import { UxElement } from "../ux-element/index.js";
import { TESTIMONIAL_COLUMNS_SPEC } from "./testimonial-columns.data.js";
import type { TestimonialColumnsProps } from "./testimonial-columns.types.js";

export const TestimonialColumns = (props: TestimonialColumnsProps) => (
  <UxElement spec={TESTIMONIAL_COLUMNS_SPEC} {...props} />
);
