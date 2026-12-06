"use client";

/**
 * ReadingFocus：句级聚焦阅读特效仅让当前句子保持清晰而淡化其余内容，左侧指示条随句高弹性滑移并更新句序计数。
 */
import { UxElement } from "../ux-element/index.js";
import { READING_FOCUS_SPEC } from "./reading-focus.data.js";
import type { ReadingFocusProps } from "./reading-focus.types.js";

export const ReadingFocus = (props: ReadingFocusProps) => (
  <UxElement spec={READING_FOCUS_SPEC} {...props} />
);
