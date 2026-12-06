"use client";

/**
 * CircularThemeSwitch：从顶栏图标位置向外圆形扩散切换深浅色主题的开关，文字、卡片与图表配色同步实时切换。
 */
import { UxElement } from "../ux-element/index.js";
import { CIRCULAR_THEME_SWITCH_SPEC } from "./circular-theme-switch.data.js";
import type { CircularThemeSwitchProps } from "./circular-theme-switch.types.js";

export const CircularThemeSwitch = (props: CircularThemeSwitchProps) => (
  <UxElement spec={CIRCULAR_THEME_SWITCH_SPEC} {...props} />
);
