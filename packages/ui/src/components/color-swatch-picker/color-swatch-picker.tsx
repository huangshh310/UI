"use client";

/**
 * ColorSwatchPicker：选中色点后色彩自底向上注满随行杯并点亮背光，选中光环弹性滑动而颜色名称同步滚动。
 */
import { UxElement } from "../ux-element/index.js";
import { COLOR_SWATCH_PICKER_SPEC } from "./color-swatch-picker.data.js";
import type { ColorSwatchPickerProps } from "./color-swatch-picker.types.js";

export const ColorSwatchPicker = (props: ColorSwatchPickerProps) => (
  <UxElement spec={COLOR_SWATCH_PICKER_SPEC} {...props} />
);
