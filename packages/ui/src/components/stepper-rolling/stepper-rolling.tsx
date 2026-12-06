"use client";

/**
 * StepperRolling：加减操作时数字如机械表盘般垂直滚转，总价同步计算且达到上下限边界时轻晃提示。
 */
import { UxElement } from "../ux-element/index.js";
import { STEPPER_ROLLING_SPEC } from "./stepper-rolling.data.js";
import type { StepperRollingProps } from "./stepper-rolling.types.js";

export const StepperRolling = (props: StepperRollingProps) => (
  <UxElement spec={STEPPER_ROLLING_SPEC} {...props} />
);
