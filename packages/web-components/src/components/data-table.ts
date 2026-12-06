/**
 * matt-data-table：跨框架声明式数据表格内核。
 * light DOM 提供列/行数据；Shadow DOM 负责排序、搜索、分页与表格 aria 状态。
 */
import {
  filterRows,
  readDataColumns,
  readDataRows,
  sortRows,
  type DataColumn,
  type DataRowData,
} from "./data-table-data.js";
import {
  parseSelected,
  selectionState,
  togglePageSelection,
  toggleRowSelection,
} from "./data-table-selection.js";
import {
  createHeaderCell,
  createRowElement,
  createSelectionHeaderCell,
} from "./data-table-render.js";

const styles = `
  :host { color: var(--matt-foreground,#171717); display: block; font-family: var(--matt-font-sans,system-ui,sans-serif); }
  [part='toolbar'] { display: flex; justify-content: flex-end; margin-block-end: 10px; }
  [part='search'] { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 8px; color: inherit; font: inherit; min-height: 34px; padding: 0 10px; }
  [part='container'] { border: 1px solid var(--matt-border,#d4d4d4); border-radius: 10px; overflow-x: auto; }
  table { border-collapse: collapse; inline-size: 100%; }
  th { background: var(--matt-muted,#f5f5f5); font-weight: 600; padding: 0; text-align: start; }
  th button { background: transparent; border: 0; color: inherit; cursor: pointer; font: inherit; inline-size: 100%; padding: 10px 12px; text-align: inherit; }
  td { border-block-start: 1px solid var(--matt-border,#e5e5e5); padding: 10px 12px; }
  [data-align='right'] { text-align: end; }
  [part='pagination'] { align-items: center; display: flex; gap: 10px; justify-content: flex-end; margin-block-start: 10px; }
  [part='pagination'] button { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 7px; color: inherit; cursor: pointer; font: inherit; padding: 5px 10px; }
  [part='pagination'] button:disabled { cursor: not-allowed; opacity: .45; }
`;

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

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.renderShell();
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, { attributes: true, childList: true, subtree: true });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
  }

  attributeChangedCallback(): void {
    this.scheduleSync();
  }

  private renderShell(): void {
    if (!this.shadowRoot || this.shadowRoot.firstChild) return;
    this.shadowRoot.innerHTML = `<style>${styles}</style><div part="toolbar"></div><div part="container"></div><div part="pagination"></div>`;
    this.shadowRoot.addEventListener("click", (event) => this.handleClick(event));
    this.shadowRoot.addEventListener("input", (event) => this.handleInput(event));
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
    this.columns = readDataColumns(this);
    this.rows = readDataRows(this);
    this.renderToolbar();
    this.renderTable();
    this.renderPagination();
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

  private pageRows(): DataRowData[] {
    const rows = this.visibleRows();
    const pageCount = Math.max(1, Math.ceil(rows.length / this.pageSize()));
    const page = Math.min(this.page(), pageCount);
    return rows.slice((page - 1) * this.pageSize(), page * this.pageSize());
  }

  private renderToolbar(): void {
    const toolbar = this.shadowRoot?.querySelector('[part="toolbar"]');
    if (!toolbar) return;
    if (!this.hasAttribute("searchable")) {
      toolbar.innerHTML = "";
      return;
    }
    if (!toolbar.querySelector('[part="search"]')) {
      toolbar.innerHTML = `<input part="search" type="search" placeholder="搜索…" aria-label="搜索表格" />`;
    }
    const input = toolbar.querySelector("input");
    if (input && input.value !== this.query) input.value = this.query;
  }

  private renderTable(): void {
    const container = this.shadowRoot?.querySelector('[part="container"]');
    if (!container) return;
    const label = this.getAttribute("label") ?? "数据表格";
    container.innerHTML = `<table><thead><tr></tr></thead><tbody></tbody></table>`;
    container.querySelector("table")?.setAttribute("aria-label", label);
    const headRow = container.querySelector("thead tr");
    const body = container.querySelector("tbody");
    if (this.hasAttribute("selectable")) headRow?.append(createSelectionHeaderCell());
    this.columns.forEach((column) =>
      headRow?.append(
        createHeaderCell(
          column,
          this.getAttribute("sort") ?? "",
          this.getAttribute("direction") ?? "",
        ),
      ),
    );
    this.pageRows().forEach((row) =>
      body?.append(
        createRowElement(row, this.columns, this.hasAttribute("selectable"), this.selectedIds()),
      ),
    );
    this.syncSelectionControl();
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
    const control = this.shadowRoot?.querySelector("[data-select-all]") as HTMLInputElement | null;
    if (!control) return;
    const state = selectionState(
      this.selectedIds(),
      this.pageRows().map((row) => row.id),
    );
    control.checked = state.all;
    control.indeterminate = state.some && !state.all;
  }

  private renderPagination(): void {
    const pagination = this.shadowRoot?.querySelector('[part="pagination"]');
    if (!pagination) return;
    const rows = this.visibleRows();
    const pageCount = Math.max(1, Math.ceil(rows.length / this.pageSize()));
    const page = Math.min(this.page(), pageCount);
    pagination.innerHTML = `
      <button part="prev" type="button" ${page <= 1 ? "disabled" : ""}>上一页</button>
      <span part="page-status">${page} / ${pageCount}</span>
      <button part="next" type="button" ${page >= pageCount ? "disabled" : ""}>下一页</button>
    `;
  }

  private handleInput(event: Event): void {
    if (
      !(event.target instanceof HTMLInputElement) ||
      event.target.getAttribute("part") !== "search"
    ) {
      return;
    }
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
    const pagination = target.closest("[part='prev'],[part='next']");
    if (pagination) {
      this.movePage(pagination.getAttribute("part") === "next" ? 1 : -1);
      return;
    }
    const header = target.closest("[data-column]") as HTMLElement | null;
    if (!header) return;
    const column = this.columns.find((item) => item.key === header.dataset.column);
    if (column?.sortable) this.toggleSort(column.key);
  }

  private movePage(delta: number): void {
    const pageCount = Math.max(1, Math.ceil(this.visibleRows().length / this.pageSize()));
    const next = Math.min(pageCount, Math.max(1, this.page() + delta));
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
        composed: true,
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
