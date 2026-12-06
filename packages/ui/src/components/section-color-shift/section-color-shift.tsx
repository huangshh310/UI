"use client";

/**
 * SectionColorShift：随页面滚动平滑过渡整屏背景色调，居中固定的罐体同步旋转并切换口味标签。
 */
import { UxElement } from "../ux-element/index.js";
import { SECTION_COLOR_SHIFT_SPEC } from "./section-color-shift.data.js";
import type { SectionColorShiftProps } from "./section-color-shift.types.js";

export const SectionColorShift = (props: SectionColorShiftProps) => (
  <UxElement spec={SECTION_COLOR_SHIFT_SPEC} {...props} />
);
