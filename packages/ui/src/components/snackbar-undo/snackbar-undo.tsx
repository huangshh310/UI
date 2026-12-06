"use client";

/**
 * SnackbarUndo：左滑行条目即可触发折叠删除，底部弹出带倒计时圆环的通知条并支持一键撤销恢复。
 */
import { UxElement } from "../ux-element/index.js";
import { SNACKBAR_UNDO_SPEC } from "./snackbar-undo.data.js";
import type { SnackbarUndoProps } from "./snackbar-undo.types.js";

export const SnackbarUndo = (props: SnackbarUndoProps) => (
  <UxElement spec={SNACKBAR_UNDO_SPEC} {...props} />
);
