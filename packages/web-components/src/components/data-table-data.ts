/** matt-data-table 的声明式数据层与纯行操作。 */
import { SafeHTMLElement } from "../utils/dom.js";

/** 列定义元素：只承载数据，不自行渲染。 */
export class MattDataColumn extends SafeHTMLElement {}

/** 行定义元素：只承载数据，不自行渲染。 */
export class MattDataRow extends SafeHTMLElement {}

/** 单元格定义元素：只承载数据，不自行渲染。 */
export class MattDataCell extends SafeHTMLElement {}

export interface DataColumn {
  align: string;
  header: string;
  key: string;
  sortable: boolean;
}

export interface DataRowData {
  cells: Record<string, string>;
  id: string;
}

const text = (element: Element | null) => element?.textContent?.trim() ?? "";

export const readDataColumns = (host: HTMLElement): DataColumn[] =>
  [...host.querySelectorAll("matt-data-column")].map((column) => ({
    align: column.getAttribute("align") ?? "left",
    header: text(column) || column.getAttribute("header") || column.getAttribute("key") || "",
    key: column.getAttribute("key") ?? "",
    sortable: column.hasAttribute("sortable"),
  }));

export const readDataRows = (host: HTMLElement): DataRowData[] =>
  [...host.querySelectorAll(":scope > matt-data-row")].map((row, index) => ({
    id: row.getAttribute("id") ?? String(index),
    cells: Object.fromEntries(
      [...row.querySelectorAll("matt-data-cell")].map((cell) => [
        cell.getAttribute("key") ?? "",
        text(cell),
      ]),
    ),
  }));

export const readTableColumns = (table: HTMLTableElement): DataColumn[] =>
  [...table.querySelectorAll("thead th[data-column]")].map((column) => ({
    align: column.getAttribute("data-align") ?? "left",
    header: text(column),
    key: column.getAttribute("data-column") ?? "",
    sortable: Boolean(column.querySelector("[data-sort]")),
  }));

export const readTableRows = (table: HTMLTableElement): DataRowData[] =>
  [...table.querySelectorAll("tbody tr[data-row-id]")].map((row, index) => ({
    id: row.getAttribute("data-row-id") ?? String(index),
    cells: Object.fromEntries(
      [...row.querySelectorAll("td[data-key]")].map((cell) => [
        cell.getAttribute("data-key") ?? "",
        text(cell),
      ]),
    ),
  }));

const numeric = (value: string) => value !== "" && !Number.isNaN(Number(value));

const compare = (left: string, right: string) => {
  if (numeric(left) && numeric(right)) return Number(left) - Number(right);
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });
};

export const sortRows = (
  rows: DataRowData[],
  key: string,
  direction: "ascending" | "descending",
): DataRowData[] => {
  const factor = direction === "ascending" ? 1 : -1;
  return rows.toSorted(
    (left: DataRowData, right: DataRowData) =>
      compare(left.cells[key] ?? "", right.cells[key] ?? "") * factor,
  );
};

export const filterRows = (rows: DataRowData[], query: string): DataRowData[] => {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return rows;
  return rows.filter((row) =>
    Object.values(row.cells).some((value) => value.toLocaleLowerCase().includes(normalized)),
  );
};
