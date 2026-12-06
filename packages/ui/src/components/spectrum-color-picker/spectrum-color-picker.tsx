"use client";

/**
 * SpectrumColorPicker：提供饱和度面板、色相条与 HEX 输入的拾色器，选色切换时手柄以弹性轨迹跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { SPECTRUM_COLOR_PICKER_SPEC } from "./spectrum-color-picker.data.js";
import type { SpectrumColorPickerProps } from "./spectrum-color-picker.types.js";

export const SpectrumColorPicker = (props: SpectrumColorPickerProps) => (
  <UxElement spec={SPECTRUM_COLOR_PICKER_SPEC} {...props} />
);
