"use client";

/**
 * AutogrowTextareaCounter：随内容自动增高的多行回复框，右下角圆环与倒计时同步提示剩余字数并拦截超限发送。
 */
import { UxElement } from "../ux-element/index.js";
import { AUTOGROW_TEXTAREA_COUNTER_SPEC } from "./autogrow-textarea-counter.data.js";
import type { AutogrowTextareaCounterProps } from "./autogrow-textarea-counter.types.js";

export const AutogrowTextareaCounter = (props: AutogrowTextareaCounterProps) => (
  <UxElement spec={AUTOGROW_TEXTAREA_COUNTER_SPEC} {...props} />
);
