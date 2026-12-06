"use client";

/**
 * ImageCompareSlider：昼夜同景图片对比滑块，拖拽中手柄放大且支持点击画面任意位置弹性跳转，靠近标签时自动淡出。
 */
import { UxElement } from "../ux-element/index.js";
import { IMAGE_COMPARE_SLIDER_SPEC } from "./image-compare-slider.data.js";
import type { ImageCompareSliderProps } from "./image-compare-slider.types.js";

export const ImageCompareSlider = (props: ImageCompareSliderProps) => (
  <UxElement spec={IMAGE_COMPARE_SLIDER_SPEC} {...props} />
);
