"use client";

/**
 * PrizeWheel：惯性手势抽奖转盘支持按力度拨动或按钮启动，顶部指针随分区边界依次弹拨并在停稳后高亮中奖区。
 */
import { UxElement } from "../ux-element/index.js";
import { PRIZE_WHEEL_SPEC } from "./prize-wheel.data.js";
import type { PrizeWheelProps } from "./prize-wheel.types.js";

export const PrizeWheel = (props: PrizeWheelProps) => (
  <UxElement spec={PRIZE_WHEEL_SPEC} {...props} />
);
