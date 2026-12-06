"use client";

/**
 * Gantt：周视图任务工期甘特编辑器，拖拽色条可调整开始日期，拖拽尾端手柄可伸缩任务持续天数。
 */
import { UxElement } from "../ux-element/index.js";
import { GANTT_SPEC } from "./gantt.data.js";
import type { GanttProps } from "./gantt.types.js";

export const Gantt = (props: GanttProps) => <UxElement spec={GANTT_SPEC} {...props} />;
