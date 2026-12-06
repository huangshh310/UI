"use client";

/**
 * DirectionalSpringTooltip：工具栏指针悬停即弹出带箭头与快捷键的提示气泡，平行移向相邻按钮时平滑滑动且零延迟。
 */
import { UxElement } from "../ux-element/index.js";
import { DIRECTIONAL_SPRING_TOOLTIP_SPEC } from "./directional-spring-tooltip.data.js";
import type { DirectionalSpringTooltipProps } from "./directional-spring-tooltip.types.js";

export const DirectionalSpringTooltip = (props: DirectionalSpringTooltipProps) => (
  <UxElement spec={DIRECTIONAL_SPRING_TOOLTIP_SPEC} {...props} />
);
