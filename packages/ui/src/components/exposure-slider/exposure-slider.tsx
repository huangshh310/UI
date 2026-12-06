"use client";

/**
 * ExposureSlider：模拟相机曝光补偿刻度尺，横向拖拽伴随惯性与橡皮筋回弹并实时调节上方照片明暗。
 */
import { UxElement } from "../ux-element/index.js";
import { EXPOSURE_SLIDER_SPEC } from "./exposure-slider.data.js";
import type { ExposureSliderProps } from "./exposure-slider.types.js";

export const ExposureSlider = (props: ExposureSliderProps) => (
  <UxElement spec={EXPOSURE_SLIDER_SPEC} {...props} />
);
