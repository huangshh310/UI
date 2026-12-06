"use client";

/**
 * LevelUpXp：游戏化经验条升级组件，完成动作后经验数值飞入蓄满进度条，溢出部分直接顺延并触发升级光环。
 */
import { UxElement } from "../ux-element/index.js";
import { LEVEL_UP_XP_SPEC } from "./level-up-xp.data.js";
import type { LevelUpXpProps } from "./level-up-xp.types.js";

export const LevelUpXp = (props: LevelUpXpProps) => (
  <UxElement spec={LEVEL_UP_XP_SPEC} {...props} />
);
