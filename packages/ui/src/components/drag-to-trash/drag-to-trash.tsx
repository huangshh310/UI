"use client";

/**
 * DragToTrash：将文件拖近废纸篓时盖子会微张，松手后吸入计数并支持一键撤销还原到原位。
 */
import { UxElement } from "../ux-element/index.js";
import { DRAG_TO_TRASH_SPEC } from "./drag-to-trash.data.js";
import type { DragToTrashProps } from "./drag-to-trash.types.js";

export const DragToTrash = (props: DragToTrashProps) => (
  <UxElement spec={DRAG_TO_TRASH_SPEC} {...props} />
);
