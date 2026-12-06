"use client";

/**
 * CircularTextBadge：沿圆周缓缓旋转的环形文字徽章，悬停加速而移出后惯性缓停，点击可逐字替换新文案。
 */
import { UxElement } from "../ux-element/index.js";
import { CIRCULAR_TEXT_BADGE_SPEC } from "./circular-text-badge.data.js";
import type { CircularTextBadgeProps } from "./circular-text-badge.types.js";

export const CircularTextBadge = (props: CircularTextBadgeProps) => (
  <UxElement spec={CIRCULAR_TEXT_BADGE_SPEC} {...props} />
);
