"use client";

/**
 * MentionPicker：输入 @ 即时弹出并过滤成员候选列表，选中后以弹性标签嵌入文本且支持按退格键整块删除。
 */
import { UxElement } from "../ux-element/index.js";
import { MENTION_PICKER_SPEC } from "./mention-picker.data.js";
import type { MentionPickerProps } from "./mention-picker.types.js";

export const MentionPicker = (props: MentionPickerProps) => (
  <UxElement spec={MENTION_PICKER_SPEC} {...props} />
);
