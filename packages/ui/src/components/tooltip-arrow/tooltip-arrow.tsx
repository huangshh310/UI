"use client";

/**
 * TooltipArrow：同一工具栏内快速移动指针时无需等待直接平滑滑移的提示气泡，边缘自动内收保持箭头对准。
 */
import { UxElement } from "../ux-element/index.js";
import { TOOLTIP_ARROW_SPEC } from "./tooltip-arrow.data.js";
import type { TooltipArrowProps } from "./tooltip-arrow.types.js";

export const TooltipArrow = (props: TooltipArrowProps) => (
  <UxElement spec={TOOLTIP_ARROW_SPEC} {...props} />
);
