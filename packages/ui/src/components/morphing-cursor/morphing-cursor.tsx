"use client";

/**
 * MorphingCursor：弹性圆点光标随悬停元素自动变形：包裹按钮轮廓、在文本处化为竖线、在图片上放大为查看圆环。
 */
import { UxElement } from "../ux-element/index.js";
import { MORPHING_CURSOR_SPEC } from "./morphing-cursor.data.js";
import type { MorphingCursorProps } from "./morphing-cursor.types.js";

export const MorphingCursor = (props: MorphingCursorProps) => (
  <UxElement spec={MORPHING_CURSOR_SPEC} {...props} />
);
