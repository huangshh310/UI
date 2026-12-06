"use client";

/**
 * DualThumbRange：双滑块价格直方图筛选器，区间外柱条沉降变灰，区间内柱条高亮并滚动更新结果数。
 */
import { UxElement } from "../ux-element/index.js";
import { DUAL_THUMB_RANGE_SPEC } from "./dual-thumb-range.data.js";
import type { DualThumbRangeProps } from "./dual-thumb-range.types.js";

export const DualThumbRange = (props: DualThumbRangeProps) => (
  <UxElement spec={DUAL_THUMB_RANGE_SPEC} {...props} />
);
