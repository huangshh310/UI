"use client";

/**
 * TypingIndicator：AI 回复前先呈跳动三点，随后逐词轻柔上浮流式输出正文，并支持中途打断生成或重新作答。
 */
import { UxElement } from "../ux-element/index.js";
import { TYPING_INDICATOR_SPEC } from "./typing-indicator.data.js";
import type { TypingIndicatorProps } from "./typing-indicator.types.js";

export const TypingIndicator = (props: TypingIndicatorProps) => (
  <UxElement spec={TYPING_INDICATOR_SPEC} {...props} />
);
