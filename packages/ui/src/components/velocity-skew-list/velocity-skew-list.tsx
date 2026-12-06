"use client";

/**
 * VelocitySkewList：随滚动速度动态产生方向性倾斜与轻微拉伸的列表卡片，停止瞬间弹性回正且顶部显示实时滚速。
 */
import { UxElement } from "../ux-element/index.js";
import { VELOCITY_SKEW_LIST_SPEC } from "./velocity-skew-list.data.js";
import type { VelocitySkewListProps } from "./velocity-skew-list.types.js";

export const VelocitySkewList = (props: VelocitySkewListProps) => (
  <UxElement spec={VELOCITY_SKEW_LIST_SPEC} {...props} />
);
