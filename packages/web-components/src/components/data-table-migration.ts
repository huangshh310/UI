/** matt-data-table 旧声明式数据节点到 SSR-first 原生 table 的兼容迁移。 */
import {
  readDataColumns,
  readDataRows,
  type DataColumn,
  type DataRowData,
} from "./data-table-data.js";
import {
  createHeaderCell,
  createRowElement,
  createSelectionHeaderCell,
} from "./data-table-render.js";

const createToolbar = (host: HTMLElement): HTMLElement => {
  const toolbar = document.createElement("div");
  toolbar.dataset.toolbar = "";
  if (!host.hasAttribute("searchable")) return toolbar;
  const search = document.createElement("input");
  search.type = "search";
  search.dataset.search = "";
  search.placeholder = "搜索…";
  search.setAttribute("aria-label", "搜索表格");
  toolbar.append(search);
  return toolbar;
};

const createTableHead = (host: HTMLElement, columns: DataColumn[]): HTMLTableSectionElement => {
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  if (host.hasAttribute("selectable")) headRow.append(createSelectionHeaderCell());
  for (const column of columns) {
    headRow.append(
      createHeaderCell(
        column,
        host.getAttribute("sort") ?? "",
        host.getAttribute("direction") ?? "",
      ),
    );
  }
  head.append(headRow);
  return head;
};

const createTableContainer = (
  host: HTMLElement,
  columns: DataColumn[],
  rows: DataRowData[],
): HTMLElement => {
  const container = document.createElement("div");
  container.dataset.tableContainer = "";
  const table = document.createElement("table");
  table.dataset.table = "";
  table.setAttribute("aria-label", host.getAttribute("label") ?? "数据表格");
  const body = document.createElement("tbody");
  for (const row of rows) {
    body.append(createRowElement(row, columns, host.hasAttribute("selectable"), []));
  }
  table.append(createTableHead(host, columns), body);
  container.append(table);
  return container;
};

const createPagination = (): HTMLElement => {
  const pagination = document.createElement("div");
  pagination.dataset.pagination = "";
  const prev = document.createElement("button");
  prev.type = "button";
  prev.dataset.prev = "";
  prev.textContent = "上一页";
  const status = document.createElement("span");
  status.dataset.pageStatus = "";
  const next = document.createElement("button");
  next.type = "button";
  next.dataset.next = "";
  next.textContent = "下一页";
  pagination.append(prev, status, next);
  return pagination;
};

/** 已经有真实 table 时绝不迁移；只有旧 matt-data-column/row/cell markup 才进入兼容路径 */
export const migrateLegacyDataTable = (host: HTMLElement): void => {
  if (host.querySelector(":scope > [data-table-container] table[data-table]")) return;
  const columns = readDataColumns(host);
  const rows = readDataRows(host);
  if (!columns.length && !rows.length) return;
  host.replaceChildren(
    createToolbar(host),
    createTableContainer(host, columns, rows),
    createPagination(),
  );
};
