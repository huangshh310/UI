"use client";

/**
 * SortFlipList：切换排序规则时列表行按升降分层平滑飞移重排，并按移动跨度高亮当前排序数值。
 */
import { UxElement } from "../ux-element/index.js";
import { SORT_FLIP_LIST_SPEC } from "./sort-flip-list.data.js";
import type { SortFlipListProps } from "./sort-flip-list.types.js";

export const SortFlipList = (props: SortFlipListProps) => (
  <UxElement spec={SORT_FLIP_LIST_SPEC} {...props} />
);
