"use client";

/**
 * RatingBreakdown：商品评分分布与筛选区块以小数精度填充星级，点击任意星级条柱可过滤对应评价并支持单条点赞计数。
 */
import { UxElement } from "../ux-element/index.js";
import { RATING_BREAKDOWN_SPEC } from "./rating-breakdown.data.js";
import type { RatingBreakdownProps } from "./rating-breakdown.types.js";

export const RatingBreakdown = (props: RatingBreakdownProps) => (
  <UxElement spec={RATING_BREAKDOWN_SPEC} {...props} />
);
