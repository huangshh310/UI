"use client";

/**
 * NumberPagination：等宽七槽数字分页条，当前页高亮胶囊随切换弹性滑移，翻页窗口滚动更新且首尾按钮自动置灰。
 */
import { UxElement } from "../ux-element/index.js";
import { NUMBER_PAGINATION_SPEC } from "./number-pagination.data.js";
import type { NumberPaginationProps } from "./number-pagination.types.js";

export const NumberPagination = (props: NumberPaginationProps) => (
  <UxElement spec={NUMBER_PAGINATION_SPEC} {...props} />
);
