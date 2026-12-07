/**
 * matt-data-table：SSR-first 跨框架声明式数据表格内核。
 * 服务端直接输出 toolbar/table/pagination；升级后接管排序、搜索、分页与选择。
 */
import { emitChange, SafeHTMLElement } from "../utils/dom.js";
import {
  filterRows,
  readTableColumns,
  readTableRows,
  sortRows,
  type DataColumn,
  type DataRowData,
} from "./data-table-data.js";
import { migrateLegacyDataTable } from "./data-table-migration.js";
import { createRowElement, createSelectionHeaderCell } from "./data-table-render.js";
import {
  parseSelected,
  selectionState,
  togglePageSelection,
  toggleRowSelection,
} from "./data-table-selection.js";

const computeDesiredRowOrder = (
  current: HTMLTableRowElement[],
  visible: DataRowData[],
): HTMLTableRowElement[] => {
  const rowsById = new Map<string, HTMLTableRowElement>();
  for (const row of current) {
    const id = row.dataset.rowId ?? "";
    if (!rowsById.has(id)) rowsById.set(id, row);
  }
  const seen = new Set<HTMLTableRowElement>();
  const desired: HTMLTableRowElement[] = [];
  const appendUnique = (el: HTMLTableRowElement | undefined) => {
    if (!el || seen.has(el)) return;
    seen.add(el);
    desired.push(el);
  };
  for (const row of visible) appendUnique(rowsById.get(row.id));
  for (const row of current) appendUnique(row);
  return desired;
};

export class MattDataTable extends SafeHTMLElement {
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
  private initialOrder: string[] = [];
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
    this.updateInitialOrder();
    table.setAttribute("aria-label", this.getAttribute("label") ?? "数据表格");
    this.ensureSelectionStructure();
    this.syncSearch();
    this.syncHeaders();
    this.syncRows();
    this.syncPagination();
    this.observer?.takeRecords();
  }

  private updateInitialOrder(): void {
    const currentIds = new Set(this.rows.map((row) => row.id));
    this.initialOrder = this.initialOrder.filter((id) => currentIds.has(id));
    const tracked = new Set(this.initialOrder);
    for (const row of this.rows) {
      if (!tracked.has(row.id)) {
        this.initialOrder.push(row.id);
        tracked.add(row.id);
      }
    }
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
    if (sort && (direction === "ascending" || direction === "descending")) {
      return sortRows(filtered, sort, direction);
    }
    const order = new Map(this.initialOrder.map((id, index) => [id, index]));
    return filtered.toSorted(
      (a, b) =>
        (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
    );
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
    const current = this.rowElements();
    const desired = computeDesiredRowOrder(current, this.visibleRows());
    if (
      desired.length === current.length &&
      desired.every((row, index) => row === current[index])
    ) {
      return;
    }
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
    if (target instanceof HTMLInputElement && target.hasAttribute("data-select-all")) {
      const pageIds = this.pageRows().map((row) => row.id);
      const state = selectionState(this.selectedIds(), pageIds);
      this.writeSelected(togglePageSelection(this.selectedIds(), pageIds, !state.all));
      return;
    }
    if (target.closest("[data-prev]")) return this.movePage(-1);
    if (target.closest("[data-next]")) return this.movePage(1);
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
    emitChange(this, {
      direction: this.getAttribute("direction") ?? "none",
      page: this.page(),
      query: this.query,
      selected: this.selectedIds(),
      sort: this.getAttribute("sort") ?? "",
    });
  }
}
