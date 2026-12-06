"use client";

/**
 * StackToFan：悬停轻度扇形展开的拍立得叠片，点击铺开为整齐网格，再点任意照片重新收拢置顶。
 */
import { UxElement } from "../ux-element/index.js";
import { STACK_TO_FAN_SPEC } from "./stack-to-fan.data.js";
import type { StackToFanProps } from "./stack-to-fan.types.js";

export const StackToFan = (props: StackToFanProps) => (
  <UxElement spec={STACK_TO_FAN_SPEC} {...props} />
);
