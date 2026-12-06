"use client";

/**
 * SlidingTabsPill：切换标签时黑色胶囊指示器弹性拉伸滑移，下方列表按切换方向逐行滑入展示。
 */
import { UxElement } from "../ux-element/index.js";
import { SLIDING_TABS_PILL_SPEC } from "./sliding-tabs-pill.data.js";
import type { SlidingTabsPillProps } from "./sliding-tabs-pill.types.js";

export const SlidingTabsPill = (props: SlidingTabsPillProps) => (
  <UxElement spec={SLIDING_TABS_PILL_SPEC} {...props} />
);
