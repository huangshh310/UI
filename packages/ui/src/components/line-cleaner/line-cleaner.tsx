"use client";

/**
 * LineCleaner：列表文本行快速清理工具，一键依次去除多余空格、删除重复项并排序，支持快捷键撤销还原。
 */
import { UxElement } from "../ux-element/index.js";
import { LINE_CLEANER_SPEC } from "./line-cleaner.data.js";
import type { LineCleanerProps } from "./line-cleaner.types.js";

export const LineCleaner = (props: LineCleanerProps) => (
  <UxElement spec={LINE_CLEANER_SPEC} {...props} />
);
