"use client";

/**
 * EmojiFeedbackSlider：滑动调节满意度时表情、背景色调与文字同步渐变，提交后表情点头致谢并切换提示。
 */
import { UxElement } from "../ux-element/index.js";
import { EMOJI_FEEDBACK_SLIDER_SPEC } from "./emoji-feedback-slider.data.js";
import type { EmojiFeedbackSliderProps } from "./emoji-feedback-slider.types.js";

export const EmojiFeedbackSlider = (props: EmojiFeedbackSliderProps) => (
  <UxElement spec={EMOJI_FEEDBACK_SLIDER_SPEC} {...props} />
);
