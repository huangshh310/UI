"use client";

/**
 * TableColumns：点击表头即可弹出菜单调整列顺序或隐藏列，选择后表格视图立即按新配置重绘。
 */
import { UxElement } from "../ux-element/index.js";
import { TABLE_COLUMNS_SPEC } from "./table-columns.data.js";
import type { TableColumnsProps } from "./table-columns.types.js";

export const TableColumns = (props: TableColumnsProps) => (
  <UxElement spec={TABLE_COLUMNS_SPEC} {...props} />
);
