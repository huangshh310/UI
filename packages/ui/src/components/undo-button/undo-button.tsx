"use client";

/**
 * UndoButton：删除列表项时底部弹出的五秒倒计时撤销胶囊按钮，点击可将条目弹回原位，悬停时暂停倒计时。
 */
import { UxElement } from "../ux-element/index.js";
import { UNDO_BUTTON_SPEC } from "./undo-button.data.js";
import type { UndoButtonProps } from "./undo-button.types.js";

export const UndoButton = (props: UndoButtonProps) => (
  <UxElement spec={UNDO_BUTTON_SPEC} {...props} />
);
