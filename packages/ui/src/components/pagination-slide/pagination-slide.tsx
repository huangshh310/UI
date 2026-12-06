"use client";

/**
 * PaginationSlide：拉伸回弹分页器在切页时先伸长高亮胶囊再收拢到位，大号页码上下滚动并伴随上方图块飞入。
 */
import { UxElement } from "../ux-element/index.js";
import { PAGINATION_SLIDE_SPEC } from "./pagination-slide.data.js";
import type { PaginationSlideProps } from "./pagination-slide.types.js";

export const PaginationSlide = (props: PaginationSlideProps) => (
  <UxElement spec={PAGINATION_SLIDE_SPEC} {...props} />
);
