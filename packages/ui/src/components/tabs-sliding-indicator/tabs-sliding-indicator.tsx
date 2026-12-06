"use client";

/**
 * TabsSlidingIndicator：三段式分段标签页，切换时高亮指示块呈果冻弹性拉伸滑过，下方内容沿对应方向滑入。
 */
import { UxElement } from "../ux-element/index.js";
import { TABS_SLIDING_INDICATOR_SPEC } from "./tabs-sliding-indicator.data.js";
import type { TabsSlidingIndicatorProps } from "./tabs-sliding-indicator.types.js";

export const TabsSlidingIndicator = (props: TabsSlidingIndicatorProps) => (
  <UxElement spec={TABS_SLIDING_INDICATOR_SPEC} {...props} />
);
