"use client";

/**
 * GradientStops：三色渐变中间色标位置编辑器，左右拖动圆点手柄即可调整色彩过渡重心并实时显示位置百分比。
 */
import { UxElement } from "../ux-element/index.js";
import { GRADIENT_STOPS_SPEC } from "./gradient-stops.data.js";
import type { GradientStopsProps } from "./gradient-stops.types.js";

export const GradientStops = (props: GradientStopsProps) => (
  <UxElement spec={GRADIENT_STOPS_SPEC} {...props} />
);
