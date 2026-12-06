"use client";

/**
 * ThinkingShimmer：自带扫光文字与旋转星标的 AI 思考状态条，点击可展开逐行流式思考过程并在完成后折叠。
 */
import { UxElement } from "../ux-element/index.js";
import { THINKING_SHIMMER_SPEC } from "./thinking-shimmer.data.js";
import type { ThinkingShimmerProps } from "./thinking-shimmer.types.js";

export const ThinkingShimmer = (props: ThinkingShimmerProps) => (
  <UxElement spec={THINKING_SHIMMER_SPEC} {...props} />
);
