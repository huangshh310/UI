/**
 * matt-data-table：SSR-first 跨框架声明式数据表格内核。
 * 服务端直接输出 toolbar/table/pagination；升级后接管排序、搜索、分页与选择。
 */
import {
  filterRows,
  readTableColumns,
  readTableRows,
  sortRows,
  type DataColumn,
  type DataRowData,
} from "./data-table-data.js";
import { migrateLegacyDataTable } from "./data-table-migration.js";
import {
  parseSelected,
  selectionState,
  togglePageSelection,
  toggleRowSelection,
} from "./data-table-selection.js";
import { createRowElement, createSelectionHeaderCell } from "./data-table-render.js";

export class MattDataTable extends HTMLElement {
  static observedAttributes = [
    "direction",
    "label",
    "page",
    "page-size",
    "searchable",
    "selectable",
    "selected",
    "sort",
  ];
  private columns: DataColumn[] = [];
  private rows: DataRowData[] = [];
  private query = "";
  private syncQueued = false;
  private observer?: MutationObserver;
  private listenersAttached = false;

  connectedCallback(): void {
    migrateLegacyDataTable(this);
    this.attachListeners();
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, { childList: true, subtree: true, characterData: true });
    this.sync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private attachListeners(): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;
    this.addEventListener("click", (event) => this.handleClick(event));
    this.addEventListener("input", (event) => this.handleInput(event));
    this.addEventListener(
      "change",
      (event) => {
        if (event.target !== this) event.stopPropagation();
      },
      true,
    );
  }

  private table(): HTMLTableElement | null {
    return this.querySelector(":scope > [data-table-container] table[data-table]");
  }

  private rowElements(): HTMLTableRowElement[] {
    return [...(this.table()?.querySelectorAll("tbody tr[data-row-id]") ?? [])].filter(
      (row): row is HTMLTableRowElement => row instanceof HTMLTableRowElement,
    );
  }

  private scheduleSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.sync();
    });
  }

  private sync(): void {
    const table = this.table();
    if (!table) return;
    this.columns = readTableColumns(table);
    this.rows = readTableRows(table);
    table.setAttribute("aria-label", this.getAttribute("label") ?? "数据表格");
    this.ensureSelectionStructure();
    this.syncSearch();
    this.syncHeaders();
    this.syncRows();
    this.syncPagination();
  }

  private ensureSelectionStructure(): void {
    const table = this.table();
    if (!table || !this.hasAttribute("selectable")) return;
    const headRow = table.querySelector("thead tr");
    if (headRow && !headRow.querySelector("[data-select-all]")) {
      headRow.prepend(createSelectionHeaderCell());
    }
    const selected = this.selectedIds();
    for (const row of this.rowElements()) {
      if (row.querySelector("[data-select-row]")) continue;
      const data = this.rows.find((item) => item.id === row.dataset.rowId);
      if (!data) continue;
      const selectionRow = createRowElement(data, [], true, selected).firstElementChild;
      if (selectionRow) row.prepend(selectionRow);
    }
  }

  private visibleRows(): DataRowData[] {
    const filtered = filterRows(this.rows, this.query);
    const sort = this.getAttribute("sort") ?? "";
    const direction = this.getAttribute("direction");
    if (!sort || (direction !== "ascending" && direction !== "descending")) return filtered;
    return sortRows(filtered, sort, direction);
  }

  private pageSize(): number {
    return Math.max(1, Number(this.getAttribute("page-size") ?? "5") || 5);
  }

  private page(): number {
    return Math.max(1, Number(this.getAttribute("page") ?? "1") || 1);
  }

  private pageCount(): number {
    return Math.max(1, Math.ceil(this.visibleRows().length / this.pageSize()));
  }

  private effectivePage(): number {
    return Math.min(this.page(), this.pageCount());
  }

  private pageRows(): DataRowData[] {
    const rows = this.visibleRows();
    const page = this.effectivePage();
    return rows.slice((page - 1) * this.pageSize(), page * this.pageSize());
  }

  private syncSearch(): void {
    const search = this.querySelector("[data-search]");
    if (!(search instanceof HTMLInputElement)) return;
    search.hidden = !this.hasAttribute("searchable");
    if (search.value !== this.query) search.value = this.query;
  }

  private syncHeaders(): void {
    const sort = this.getAttribute("sort") ?? "";
    const direction = this.getAttribute("direction") ?? "";
    for (const header of this.querySelectorAll("thead th[data-column]")) {
      const key = header.getAttribute("data-column");
      header.setAttribute("aria-sort", key === sort ? direction || "ascending" : "none");
    }
  }

  private syncRows(): void {
    this.reorderRows();
    const visibleIds = new Set(this.pageRows().map((row) => row.id));
    const selected = this.selectedIds();
    for (const row of this.rowElements()) {
      const id = row.dataset.rowId ?? "";
      row.hidden = !visibleIds.has(id);
      row.setAttribute("aria-selected", selected.includes(id) ? "true" : "false");
      const control = row.querySelector("[data-select-row]");
      if (control instanceof HTMLInputElement) control.checked = selected.includes(id);
    }
    this.syncSelectionControl();
  }

  private reorderRows(): void {
    const body = this.table()?.querySelector("tbody");
    if (!body) return;
    const rowsById = new Map(this.rowElements().map((row) => [row.dataset.rowId ?? "", row]));
    const visibleOrder = this.visibleRows()
      .map((row) => rowsById.get(row.id))
      .filter((row): row is HTMLTableRowElement => Boolean(row));
    const visibleSet = new Set(visibleOrder);
    const hiddenOrder = this.rowElements().filter((row) => !visibleSet.has(row));
    const desired = [...visibleOrder, ...hiddenOrder];
    const current = this.rowElements();
    if (desired.every((row, index) => row === current[index])) return;
    for (const row of desired) body.append(row);
  }

  private syncPagination(): void {
    const page = this.effectivePage();
    const count = this.pageCount();
    const prev = this.querySelector("[data-prev]");
    const next = this.querySelector("[data-next]");
    const status = this.querySelector("[data-page-status]");
    if (prev instanceof HTMLButtonElement) prev.disabled = page <= 1;
    if (next instanceof HTMLButtonElement) next.disabled = page >= count;
    const text = `${page} / ${count}`;
    if (status && status.textContent !== text) status.textContent = text;
  }

  private selectedIds(): string[] {
    return parseSelected(this.getAttribute("selected"));
  }

  private writeSelected(ids: string[]): void {
    if (ids.length) this.setAttribute("selected", ids.join(","));
    else this.removeAttribute("selected");
    this.dispatchChange();
  }

  private syncSelectionControl(): void {
    const control = this.querySelector("[data-select-all]");
    if (!(control instanceof HTMLInputElement)) return;
    const state = selectionState(
      this.selectedIds(),
      this.pageRows().map((row) => row.id),
    );
    control.checked = state.all;
    control.indeterminate = state.some && !state.all;
  }

  private handleInput(event: Event): void {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches("[data-search]"))
      return;
    this.query = event.target.value;
    this.setAttribute("page", "1");
    this.sync();
    this.dispatchChange();
  }

  private handleClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (target instanceof HTMLInputElement && target.dataset.selectRow) {
      this.writeSelected(
        toggleRowSelection(this.selectedIds(), target.dataset.selectRow, target.checked),
      );
      return;
    }
    if (target instanceof HTMLInputElement && target.dataset.selectAll) {
      const pageIds = this.pageRows().map((row) => row.id);
      const state = selectionState(this.selectedIds(), pageIds);
      this.writeSelected(togglePageSelection(this.selectedIds(), pageIds, !state.all));
      return;
    }
    if (target.closest("[data-prev]")) {
      this.movePage(-1);
      return;
    }
    if (target.closest("[data-next]")) {
      this.movePage(1);
      return;
    }
    const header = target.closest("[data-column]") as HTMLElement | null;
    const column = this.columns.find((item) => item.key === header?.dataset.column);
    if (column?.sortable) this.toggleSort(column.key);
  }

  private movePage(delta: number): void {
    const next = Math.min(this.pageCount(), Math.max(1, this.page() + delta));
    if (next === this.page()) return;
    this.setAttribute("page", String(next));
    this.dispatchChange();
  }

  private toggleSort(key: string): void {
    const current = this.getAttribute("sort");
    const direction = this.getAttribute("direction");
    if (current !== key || !direction) {
      this.setAttribute("sort", key);
      this.setAttribute("direction", "ascending");
    } else if (direction === "ascending") {
      this.setAttribute("direction", "descending");
    } else {
      this.removeAttribute("sort");
      this.removeAttribute("direction");
    }
    this.dispatchChange();
  }

  private dispatchChange(): void {
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        detail: {
          direction: this.getAttribute("direction") ?? "none",
          page: this.page(),
          query: this.query,
          selected: this.selectedIds(),
          sort: this.getAttribute("sort") ?? "",
        },
      }),
    );
  }
}
