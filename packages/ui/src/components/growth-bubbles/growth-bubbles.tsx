"use client";

/**
 * GrowthBubbles：跨季度应用增长气泡图，横向拖动图表背景可穿梭各季度变化，点击气泡还可留下历史轨迹线。
 */
import { UxElement } from "../ux-element/index.js";
import { GROWTH_BUBBLES_SPEC } from "./growth-bubbles.data.js";
import type { GrowthBubblesProps } from "./growth-bubbles.types.js";

export const GrowthBubbles = (props: GrowthBubblesProps) => (
  <UxElement spec={GROWTH_BUBBLES_SPEC} {...props} />
);
