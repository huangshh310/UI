"use client";

/**
 * TimelineLightUp：随页面向下滚动自顶向下点亮居中发光时间轴，触达节点时点亮圆点并从两侧交替滑入年份卡片。
 */
import { UxElement } from "../ux-element/index.js";
import { TIMELINE_LIGHT_UP_SPEC } from "./timeline-light-up.data.js";
import type { TimelineLightUpProps } from "./timeline-light-up.types.js";

export const TimelineLightUp = (props: TimelineLightUpProps) => (
  <UxElement spec={TIMELINE_LIGHT_UP_SPEC} {...props} />
);
