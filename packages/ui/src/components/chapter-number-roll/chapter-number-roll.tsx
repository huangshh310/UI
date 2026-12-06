"use client";

/**
 * ChapterNumberRoll：随右侧正文滚动连续滚动的巨型章节数字，搭配下方阅读进度环与向上滑入的章节标题。
 */
import { UxElement } from "../ux-element/index.js";
import { CHAPTER_NUMBER_ROLL_SPEC } from "./chapter-number-roll.data.js";
import type { ChapterNumberRollProps } from "./chapter-number-roll.types.js";

export const ChapterNumberRoll = (props: ChapterNumberRollProps) => (
  <UxElement spec={CHAPTER_NUMBER_ROLL_SPEC} {...props} />
);
