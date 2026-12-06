"use client";

/**
 * ActivityRings：三层活动圆环依次向内填充并支持超额套圈，切换星期时数值与环长联动平滑过渡。
 */
import { UxElement } from "../ux-element/index.js";
import { ACTIVITY_RINGS_SPEC } from "./activity-rings.data.js";
import type { ActivityRingsProps } from "./activity-rings.types.js";

export const ActivityRings = (props: ActivityRingsProps) => (
  <UxElement spec={ACTIVITY_RINGS_SPEC} {...props} />
);
