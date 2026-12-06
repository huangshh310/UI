"use client";

/**
 * ReviewSummary：评价评分概览与分布条在入场时从零计数并按半星填充，悬停某星级条柱可高亮该行并显示具体评价人数。
 */
import { UxElement } from "../ux-element/index.js";
import { REVIEW_SUMMARY_SPEC } from "./review-summary.data.js";
import type { ReviewSummaryProps } from "./review-summary.types.js";

export const ReviewSummary = (props: ReviewSummaryProps) => (
  <UxElement spec={REVIEW_SUMMARY_SPEC} {...props} />
);
