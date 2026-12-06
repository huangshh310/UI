"use client";

/**
 * HistoryUndoRedo：分支式编辑历史树组件，撤销后进行新修改会保留原有分支而非丢弃，点击任意历史节点可无损回溯。
 */
import { UxElement } from "../ux-element/index.js";
import { HISTORY_UNDO_REDO_SPEC } from "./history-undo-redo.data.js";
import type { HistoryUndoRedoProps } from "./history-undo-redo.types.js";

export const HistoryUndoRedo = (props: HistoryUndoRedoProps) => (
  <UxElement spec={HISTORY_UNDO_REDO_SPEC} {...props} />
);
