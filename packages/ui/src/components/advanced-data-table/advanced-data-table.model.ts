/**
 * AdvancedDataTable 的默认文案与受控 / 非受控状态工具。
 */
import { useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AdvancedDataTableLabels } from "./advanced-data-table.types.js";

export const DEFAULT_ADVANCED_DATA_TABLE_LABELS: AdvancedDataTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  table: "高级数据表格",
  search: "搜索高级表格",
  searchPlaceholder: "搜索关键字…",
  clearSearch: "清除搜索",
  densityGroup: "行密度",
  densityCompact: "紧凑",
  densityNormal: "标准",
  densityComfortable: "宽松",
  columns: "列显隐",
  visibleColumns: "显示列",
  exportCsv: "导出 CSV",
  selectedCount: (count) => `已选 ${count} 项`,
  clearSelection: "取消选择",
  selectAllRows: "选择当前页全部行",
  selectRow: (rowNumber) => `选择第 ${rowNumber} 行`,
  filterBy: (facet) => `按${facet}筛选`,
  clearFacet: "清除此项筛选",
  resetFilters: "重置",
  noResults: "暂无匹配记录",
  clearFilters: "清空搜索与筛选",
  range: (start, end, total) => `显示 ${start}–${end} 条，共 ${total} 条`,
  noMatches: "共 0 条匹配记录",
  page: (page, pageCount) => `第 ${page} / ${pageCount} 页`,
  previousPage: "上一页",
  nextPage: "下一页",
};

/** TanStack 状态更新器：值或基于上一值的函数 */
export type Updater<T> = T | ((prev: T) => T);

/** 受控值优先；未受控时写入内部状态。每次变化都通知 onChange */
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
