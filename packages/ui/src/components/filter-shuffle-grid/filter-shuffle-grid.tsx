"use client";

/**
 * FilterShuffleGrid：筛选图库时未匹配图块缩放退场，其余图块平滑前移补位重排并滚动更新剩余数量统计。
 */
import { UxElement } from "../ux-element/index.js";
import { FILTER_SHUFFLE_GRID_SPEC } from "./filter-shuffle-grid.data.js";
import type { FilterShuffleGridProps } from "./filter-shuffle-grid.types.js";

export const FilterShuffleGrid = (props: FilterShuffleGridProps) => (
  <UxElement spec={FILTER_SHUFFLE_GRID_SPEC} {...props} />
);
