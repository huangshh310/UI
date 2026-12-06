/** matt-data-table 的 Shadow DOM 单元格构造。 */
import type { DataColumn, DataRowData } from "./data-table-data.js";

export const createSelectionHeaderCell = (): HTMLTableCellElement => {
  const th = document.createElement("th");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.dataset.selectAll = "true";
  input.setAttribute("aria-label", "选择当前页全部行");
  th.append(input);
  return th;
};

export const createSelectionCell = (row: DataRowData, selected: string[]): HTMLTableCellElement => {
  const td = document.createElement("td");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.dataset.selectRow = row.id;
  input.checked = selected.includes(row.id);
  input.setAttribute("aria-label", "选择该行");
  td.append(input);
  return td;
};

export const createHeaderCell = (
  column: DataColumn,
  sort: string,
  direction: string,
): HTMLTableCellElement => {
  const th = document.createElement("th");
  th.dataset.column = column.key;
  th.dataset.align = column.align;
  if (sort === column.key) th.setAttribute("aria-sort", direction || "ascending");
  if (column.sortable) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = column.header;
    th.append(button);
  } else {
    th.textContent = column.header;
  }
  return th;
};

export const createRowElement = (
  row: DataRowData,
  columns: DataColumn[],
  selectable: boolean,
  selected: string[],
): HTMLTableRowElement => {
  const tr = document.createElement("tr");
  tr.dataset.rowId = row.id;
  tr.setAttribute("aria-selected", selected.includes(row.id) ? "true" : "false");
  if (selectable) tr.append(createSelectionCell(row, selected));
  columns.forEach((column) => {
    const td = document.createElement("td");
    td.dataset.align = column.align;
    td.textContent = row.cells[column.key] ?? "";
    tr.append(td);
  });
  return tr;
};
