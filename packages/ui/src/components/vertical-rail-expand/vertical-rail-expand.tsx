"use client";

/**
 * VerticalRailExpand：可一键展开宽度的侧边导航栏，图标旁依次滑出菜单名称并推开右侧视图，高亮块随选中项垂直滑移。
 */
import { UxElement } from "../ux-element/index.js";
import { VERTICAL_RAIL_EXPAND_SPEC } from "./vertical-rail-expand.data.js";
import type { VerticalRailExpandProps } from "./vertical-rail-expand.types.js";

export const VerticalRailExpand = (props: VerticalRailExpandProps) => (
  <UxElement spec={VERTICAL_RAIL_EXPAND_SPEC} {...props} />
);
