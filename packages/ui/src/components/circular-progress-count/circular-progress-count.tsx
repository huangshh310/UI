"use client";

/**
 * CircularProgressCount：图标表面覆有顺时针消退暗幕的安装进度指示器，支持点击暂停并在完成后弹跳弹出打开按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { CIRCULAR_PROGRESS_COUNT_SPEC } from "./circular-progress-count.data.js";
import type { CircularProgressCountProps } from "./circular-progress-count.types.js";

export const CircularProgressCount = (props: CircularProgressCountProps) => (
  <UxElement spec={CIRCULAR_PROGRESS_COUNT_SPEC} {...props} />
);
