"use client";

/**
 * AchievementBadges：解锁成就徽章时进度条蓄满、挂锁弹飞并迸发扫光火花，已解锁徽章支持点击翻转。
 */
import { UxElement } from "../ux-element/index.js";
import { ACHIEVEMENT_BADGES_SPEC } from "./achievement-badges.data.js";
import type { AchievementBadgesProps } from "./achievement-badges.types.js";

export const AchievementBadges = (props: AchievementBadgesProps) => (
  <UxElement spec={ACHIEVEMENT_BADGES_SPEC} {...props} />
);
