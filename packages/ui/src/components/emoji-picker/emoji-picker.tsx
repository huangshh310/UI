"use client";

/**
 * EmojiPicker：位于聊天气泡下方的紧凑表情选择器，支持分类搜索与悬停放大，选中后飞入气泡角标。
 */
import { UxElement } from "../ux-element/index.js";
import { EMOJI_PICKER_SPEC } from "./emoji-picker.data.js";
import type { EmojiPickerProps } from "./emoji-picker.types.js";

export const EmojiPicker = (props: EmojiPickerProps) => (
  <UxElement spec={EMOJI_PICKER_SPEC} {...props} />
);
