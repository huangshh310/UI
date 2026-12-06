"use client";

/**
 * GlowBorderCards：暗色网格卡片随指针位置点亮柔和边框光晕，光线还会跨越间隙照亮相邻卡片边缘如同一盏灯。
 */
import { UxElement } from "../ux-element/index.js";
import { GLOW_BORDER_CARDS_SPEC } from "./glow-border-cards.data.js";
import type { GlowBorderCardsProps } from "./glow-border-cards.types.js";

export const GlowBorderCards = (props: GlowBorderCardsProps) => (
  <UxElement spec={GLOW_BORDER_CARDS_SPEC} {...props} />
);
