"use client";

/**
 * TopographicContours：随指针悬停隆起地形山丘的动态等高线地图，点击可抬升带海拔标注的山峰且高线呈暖色加粗。
 */
import { UxElement } from "../ux-element/index.js";
import { TOPOGRAPHIC_CONTOURS_SPEC } from "./topographic-contours.data.js";
import type { TopographicContoursProps } from "./topographic-contours.types.js";

export const TopographicContours = (props: TopographicContoursProps) => (
  <UxElement spec={TOPOGRAPHIC_CONTOURS_SPEC} {...props} />
);
