/**
 * Gantt 的类型定义。
 */
import type { UxElementProps } from "../ux-element/index.js";

export type GanttProps = Omit<UxElementProps, "spec">;
