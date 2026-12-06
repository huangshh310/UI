"use client";

/**
 * ThemeModeToggle：内置昼夜天色画面的暗黑模式开关，点击后太阳化作月牙，云朵沉落同时星光闪耀且不受外部主题影响。
 */
import { UxElement } from "../ux-element/index.js";
import { THEME_MODE_TOGGLE_SPEC } from "./theme-mode-toggle.data.js";
import type { ThemeModeToggleProps } from "./theme-mode-toggle.types.js";

export const ThemeModeToggle = (props: ThemeModeToggleProps) => (
  <UxElement spec={THEME_MODE_TOGGLE_SPEC} {...props} />
);
