"use client";

/**
 * UnderlineStyles：集中展示左进右出、中心扩散、波浪、双线交叉与圆点延展五种悬停与聚焦下划线动效的导航链接。
 */
import { UxElement } from "../ux-element/index.js";
import { UNDERLINE_STYLES_SPEC } from "./underline-styles.data.js";
import type { UnderlineStylesProps } from "./underline-styles.types.js";

export const UnderlineStyles = (props: UnderlineStylesProps) => (
  <UxElement spec={UNDERLINE_STYLES_SPEC} {...props} />
);
