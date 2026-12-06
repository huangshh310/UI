"use client";

/**
 * SpotlightNewsCard：随指针倾斜并汇聚表面高光与边框光晕的新闻卡片，支持一键切换已读状态与微弱圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { SPOTLIGHT_NEWS_CARD_SPEC } from "./spotlight-news-card.data.js";
import type { SpotlightNewsCardProps } from "./spotlight-news-card.types.js";

export const SpotlightNewsCard = (props: SpotlightNewsCardProps) => (
  <UxElement spec={SPOTLIGHT_NEWS_CARD_SPEC} {...props} />
);
