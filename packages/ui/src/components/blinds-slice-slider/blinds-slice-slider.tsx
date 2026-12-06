"use client";

/**
 * BlindsSliceSlider：切换幻灯片时画面分裂为八条竖向百叶窗依次翻转，边缘随角度变暗呈现出立体厚度感。
 */
import { UxElement } from "../ux-element/index.js";
import { BLINDS_SLICE_SLIDER_SPEC } from "./blinds-slice-slider.data.js";
import type { BlindsSliceSliderProps } from "./blinds-slice-slider.types.js";

export const BlindsSliceSlider = (props: BlindsSliceSliderProps) => (
  <UxElement spec={BLINDS_SLICE_SLIDER_SPEC} {...props} />
);
