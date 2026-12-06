"use client";

/**
 * ShimmerGradientText：标题高亮词呈现流动渐变色，下方 AI 思考提示自带扫光特效并在作答后切换正文。
 */
import { UxElement } from "../ux-element/index.js";
import { SHIMMER_GRADIENT_TEXT_SPEC } from "./shimmer-gradient-text.data.js";
import type { ShimmerGradientTextProps } from "./shimmer-gradient-text.types.js";

export const ShimmerGradientText = (props: ShimmerGradientTextProps) => (
  <UxElement spec={SHIMMER_GRADIENT_TEXT_SPEC} {...props} />
);
