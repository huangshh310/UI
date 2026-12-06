"use client";

/**
 * TiltToFlatScreen：随页面下滑逐渐由仰角倾倒拉直放平并放大加深投影的产品屏，放平后内部图表柱条随即升起。
 */
import { UxElement } from "../ux-element/index.js";
import { TILT_TO_FLAT_SCREEN_SPEC } from "./tilt-to-flat-screen.data.js";
import type { TiltToFlatScreenProps } from "./tilt-to-flat-screen.types.js";

export const TiltToFlatScreen = (props: TiltToFlatScreenProps) => (
  <UxElement spec={TILT_TO_FLAT_SCREEN_SPEC} {...props} />
);
