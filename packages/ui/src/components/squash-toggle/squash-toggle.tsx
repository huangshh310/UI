"use client";

/**
 * SquashToggle：切换状态时滑块圆钮如橡胶般拉伸回弹，内部符号重绘切换且支持直接左右拖拽。
 */
import { UxElement } from "../ux-element/index.js";
import { SQUASH_TOGGLE_SPEC } from "./squash-toggle.data.js";
import type { SquashToggleProps } from "./squash-toggle.types.js";

export const SquashToggle = (props: SquashToggleProps) => (
  <UxElement spec={SQUASH_TOGGLE_SPEC} {...props} />
);
