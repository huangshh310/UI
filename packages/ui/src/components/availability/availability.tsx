"use client";

/**
 * Availability：按周排班的空闲时段网格选择器，支持点选或拖拽涂抹多个时段并实时统计总时长。
 */
import { UxElement } from "../ux-element/index.js";
import { AVAILABILITY_SPEC } from "./availability.data.js";
import type { AvailabilityProps } from "./availability.types.js";

export const Availability = (props: AvailabilityProps) => (
  <UxElement spec={AVAILABILITY_SPEC} {...props} />
);
