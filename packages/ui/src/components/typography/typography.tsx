"use client";

/**
 * Typography：用于直观对比不同字重视觉效果的字体样本展板，拖动字重滑块即可同步更新上下双行字号预览。
 */
import { UxElement } from "../ux-element/index.js";
import { TYPOGRAPHY_SPEC } from "./typography.data.js";
import type { TypographyProps } from "./typography.types.js";

export const Typography = (props: TypographyProps) => (
  <UxElement spec={TYPOGRAPHY_SPEC} {...props} />
);
