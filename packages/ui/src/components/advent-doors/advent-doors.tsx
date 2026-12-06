"use client";

/**
 * AdventDoors：倒数日历中可按日期推开今日及之前的小门查看惊喜，未到日期的小门会带锁抖动。
 */
import { UxElement } from "../ux-element/index.js";
import { ADVENT_DOORS_SPEC } from "./advent-doors.data.js";
import type { AdventDoorsProps } from "./advent-doors.types.js";

export const AdventDoors = (props: AdventDoorsProps) => (
  <UxElement spec={ADVENT_DOORS_SPEC} {...props} />
);
