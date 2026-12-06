"use client";

/**
 * StreakFlame：点亮今日打卡格后中央三层摇曳火焰跃升放大并迸发火星，集满一周后亮起全勤徽章。
 */
import { UxElement } from "../ux-element/index.js";
import { STREAK_FLAME_SPEC } from "./streak-flame.data.js";
import type { StreakFlameProps } from "./streak-flame.types.js";

export const StreakFlame = (props: StreakFlameProps) => (
  <UxElement spec={STREAK_FLAME_SPEC} {...props} />
);
