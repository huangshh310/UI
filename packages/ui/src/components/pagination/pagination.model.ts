/**
 * Pagination 的默认文案与页码区间计算。
 */
import type { PaginationLabels } from "./pagination.types.js";

export const DEFAULT_PAGINATION_LABELS: PaginationLabels = {
  navigation: "分页导航",
  previous: "上一页",
  next: "下一页",
  first: "第一页",
  last: "最后一页",
  page: (page) => `第 ${page} 页`,
};

export const buildRange = (page: number, total: number, siblings: number): (number | "dots")[] => {
  if (total <= siblings * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const list: (number | "dots")[] = [1];
  if (left > 2) list.push("dots");
  for (let i = left; i <= right; i += 1) list.push(i);
  if (right < total - 1) list.push("dots");
  list.push(total);
  return list;
};
