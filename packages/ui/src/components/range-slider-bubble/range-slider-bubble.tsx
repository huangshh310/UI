"use client";

/**
 * RangeSliderBubble：动态倾角气泡滑块在快速拖动时数值气泡随速度反向倾斜，停稳后弹性回正并联动更新进度条与刻度。
 */
import { UxElement } from "../ux-element/index.js";
import { RANGE_SLIDER_BUBBLE_SPEC } from "./range-slider-bubble.data.js";
import type { RangeSliderBubbleProps } from "./range-slider-bubble.types.js";

export const RangeSliderBubble = (props: RangeSliderBubbleProps) => (
  <UxElement spec={RANGE_SLIDER_BUBBLE_SPEC} {...props} />
);
