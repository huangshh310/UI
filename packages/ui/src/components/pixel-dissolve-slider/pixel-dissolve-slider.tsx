"use client";

/**
 * PixelDissolveSlider：像素溶解切图轮播器将画面拆分为网格逐块浮现新照片，并支持切换波浪、中心扩散或随机传播模式。
 */
import { UxElement } from "../ux-element/index.js";
import { PIXEL_DISSOLVE_SLIDER_SPEC } from "./pixel-dissolve-slider.data.js";
import type { PixelDissolveSliderProps } from "./pixel-dissolve-slider.types.js";

export const PixelDissolveSlider = (props: PixelDissolveSliderProps) => (
  <UxElement spec={PIXEL_DISSOLVE_SLIDER_SPEC} {...props} />
);
