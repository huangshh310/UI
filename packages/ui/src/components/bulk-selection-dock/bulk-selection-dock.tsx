"use client";

/**
 * BulkSelectionDock：多文件批量操作悬浮坞，勾选文件后底部浮出动作条并在归档后支持即时撤销恢复。
 */
import { UxElement } from "../ux-element/index.js";
import { BULK_SELECTION_DOCK_SPEC } from "./bulk-selection-dock.data.js";
import type { BulkSelectionDockProps } from "./bulk-selection-dock.types.js";

export const BulkSelectionDock = (props: BulkSelectionDockProps) => (
  <UxElement spec={BULK_SELECTION_DOCK_SPEC} {...props} />
);
