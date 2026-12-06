"use client";

/**
 * FeedbackPins：在页面预览中开启批注模式后可任意落点插针发表评论，解决后图钉转为绿色完成标记。
 */
import { UxElement } from "../ux-element/index.js";
import { FEEDBACK_PINS_SPEC } from "./feedback-pins.data.js";
import type { FeedbackPinsProps } from "./feedback-pins.types.js";

export const FeedbackPins = (props: FeedbackPinsProps) => (
  <UxElement spec={FEEDBACK_PINS_SPEC} {...props} />
);
