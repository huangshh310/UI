"use client";

/**
 * SunMoonToggle：切换昼夜主题的天空开关，太阳滑过变为带陨石坑的月亮，云朵下沉同时繁星浮现闪烁。
 */
import { UxElement } from "../ux-element/index.js";
import { SUN_MOON_TOGGLE_SPEC } from "./sun-moon-toggle.data.js";
import type { SunMoonToggleProps } from "./sun-moon-toggle.types.js";

export const SunMoonToggle = (props: SunMoonToggleProps) => (
  <UxElement spec={SUN_MOON_TOGGLE_SPEC} {...props} />
);
