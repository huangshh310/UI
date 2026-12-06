"use client";

/**
 * StarRating：鼠标滑过实时预览星级高亮，点击确认后星星带火花特效依次弹出并联动匹配评分文案。
 */
import { UxElement } from "../ux-element/index.js";
import { STAR_RATING_SPEC } from "./star-rating.data.js";
import type { StarRatingProps } from "./star-rating.types.js";

export const StarRating = (props: StarRatingProps) => (
  <UxElement spec={STAR_RATING_SPEC} {...props} />
);
