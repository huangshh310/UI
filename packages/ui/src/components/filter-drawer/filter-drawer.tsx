"use client";

/**
 * FilterDrawer：移动端商品筛选抽屉，实时滚动计算匹配数量，确认后列表精简重排并在顶部保留条件标签。
 */
import { UxElement } from "../ux-element/index.js";
import { FILTER_DRAWER_SPEC } from "./filter-drawer.data.js";
import type { FilterDrawerProps } from "./filter-drawer.types.js";

export const FilterDrawer = (props: FilterDrawerProps) => (
  <UxElement spec={FILTER_DRAWER_SPEC} {...props} />
);
