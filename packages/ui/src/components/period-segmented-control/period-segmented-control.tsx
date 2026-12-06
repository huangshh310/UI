"use client";

/**
 * PeriodSegmentedControl：时间周期分段控制器在切换日、周、月、年时滑块弹性伸展移动，大数字计数过渡且折线图同步重绘。
 */
import { UxElement } from "../ux-element/index.js";
import { PERIOD_SEGMENTED_CONTROL_SPEC } from "./period-segmented-control.data.js";
import type { PeriodSegmentedControlProps } from "./period-segmented-control.types.js";

export const PeriodSegmentedControl = (props: PeriodSegmentedControlProps) => (
  <UxElement spec={PERIOD_SEGMENTED_CONTROL_SPEC} {...props} />
);
