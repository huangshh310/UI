/**
 * DataTable 的默认文案与受控 / 非受控状态工具。
 */
import { useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { DataTableLabels } from "./data-table.types.js";

export const DEFAULT_DATA_TABLE_LABELS: DataTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  table: "数据表格",
  search: "搜索表格",
  searchPlaceholder: "搜索记录…",
  clearSearch: "清除搜索",
  totalCount: (count) => `共 ${count} 条`,
  compactTotalCount: (count) => `${count} 条`,
  expandColumn: "展开详情",
  expandRow: (rowNumber) => `展开第 ${rowNumber} 行详情`,
  collapseRow: (rowNumber) => `收起第 ${rowNumber} 行详情`,
  selectAllRows: "选择当前页全部行",
  selectRow: (rowNumber) => `选择第 ${rowNumber} 行`,
  noResults: "暂无匹配记录",
  clearSearchAction: "清空搜索",
  range: (start, end, total) => `显示 ${start}–${end} 条，共 ${total} 条`,
  selectedCount: (count) => `已选 ${count} 项`,
  page: (page, pageCount) => `第 ${page} / ${pageCount} 页`,
  previousPage: "上一页",
  nextPage: "下一页",
};

export type Updater<T> = T | ((prev: T) => T);

export const useControllable = <T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) => {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (updater: Updater<T>) => {
    const next = typeof updater === "function" ? (updater as (prev: T) => T)(current) : updater;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
};
