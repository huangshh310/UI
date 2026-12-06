"use client";

/**
 * DrumTimePicker：三列圆柱滚轮选择器带来 3D 弧面透视滚动体验，松手自动吸附并实时更新剩余时长。
 */
import { UxElement } from "../ux-element/index.js";
import { DRUM_TIME_PICKER_SPEC } from "./drum-time-picker.data.js";
import type { DrumTimePickerProps } from "./drum-time-picker.types.js";

export const DrumTimePicker = (props: DrumTimePickerProps) => (
  <UxElement spec={DRUM_TIME_PICKER_SPEC} {...props} />
);
