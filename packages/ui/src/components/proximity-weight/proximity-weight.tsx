"use client";

/**
 * ProximityWeight：距离感应可变字重标题使字母随光标距离平滑变粗而不引起行宽晃动，点击可切换为近细远粗反转模式。
 */
import { UxElement } from "../ux-element/index.js";
import { PROXIMITY_WEIGHT_SPEC } from "./proximity-weight.data.js";
import type { ProximityWeightProps } from "./proximity-weight.types.js";

export const ProximityWeight = (props: ProximityWeightProps) => (
  <UxElement spec={PROXIMITY_WEIGHT_SPEC} {...props} />
);
