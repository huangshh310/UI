"use client";

/**
 * KanbanDrag：可拖拽排序的任务看板，抓取卡片微倾抬起并在目标列预留落位空隙，移入完成列自动划线打勾。
 */
import { UxElement } from "../ux-element/index.js";
import { KANBAN_DRAG_SPEC } from "./kanban-drag.data.js";
import type { KanbanDragProps } from "./kanban-drag.types.js";

export const KanbanDrag = (props: KanbanDragProps) => (
  <UxElement spec={KANBAN_DRAG_SPEC} {...props} />
);
