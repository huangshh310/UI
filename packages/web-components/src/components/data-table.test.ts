/** matt-data-table 的 SSR-first 行为规约：真实 table、排序、搜索、分页与选择。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattDataCell, MattDataColumn, MattDataRow, MattDataTable } from "../index.js";

void MattDataCell;
void MattDataColumn;
void MattDataRow;
void MattDataTable;

const required = <T>(value: T | null | undefined): T => {
  if (!value) throw new Error("测试前置元素不存在");
  return value;
};

afterEach(() => {
  document.body.innerHTML = "";
});

const cell = (key: string, value: string) => `<td data-key="${key}">${value}</td>`;
const rowMarkup = (id: string, name: string, score: string, hidden = false) => `
      <tr data-row-id="${id}" aria-selected="false"${hidden ? " hidden" : ""}>${cell("name", name)}${cell("score", score)}</tr>`;

const tableMarkup = (selectable = false) => `
  <div data-toolbar><input data-search type="search" placeholder="搜索…" aria-label="搜索表格"></div>
  <div data-table-container>
    <table data-table aria-label="成员表">
      <thead><tr>
        ${selectable ? '<th data-select-header><input type="checkbox" data-select-all aria-label="选择当前页全部行"></th>' : ""}
        <th data-column="name" data-align="left" aria-sort="none"><button type="button" data-sort="name">成员</button></th>
        <th data-column="score" data-align="right" aria-sort="none"><button type="button" data-sort="score">评分</button></th>
      </tr></thead>
      <tbody>
${rowMarkup("1", "Bart", "95")}
${rowMarkup("2", "Alice", "80")}
${rowMarkup("3", "Carol", "70", true)}
      </tbody>
    </table>
  </div>
  <div data-pagination>
    <button type="button" data-prev disabled>上一页</button>
    <span data-page-status>1 / 2</span>
    <button type="button" data-next>下一页</button>
  </div>`;

const legacyMarkup = `
  <matt-data-column key="name" header="成员" sortable></matt-data-column>
  <matt-data-column key="score" header="评分" sortable align="right"></matt-data-column>
  <matt-data-row id="1"><matt-data-cell key="name">Bart</matt-data-cell><matt-data-cell key="score">95</matt-data-cell></matt-data-row>
  <matt-data-row id="2"><matt-data-cell key="name">Alice</matt-data-cell><matt-data-cell key="score">80</matt-data-cell></matt-data-row>`;

const renderTable = (attrs = `searchable page-size="2" label="成员表"`, markup = tableMarkup()) => {
  document.body.innerHTML = `<matt-data-table ${attrs}>${markup}</matt-data-table>`;
  return required(document.querySelector("matt-data-table"));
};

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
const rows = (element: Element): HTMLTableRowElement[] =>
  [...element.querySelectorAll("tbody tr")] as HTMLTableRowElement[];
const visibleRows = (element: Element) => rows(element).filter((tableRow) => !tableRow.hidden);
const click = (element: Element) =>
  element.dispatchEvent(new MouseEvent("click", { bubbles: true }));

describe("matt-data-table", () => {
  it("接管 SSR table，不创建 Shadow DOM，并保留分页隐藏状态", async () => {
    const element = renderTable();
    await flush();
    expect(element.shadowRoot).toBeNull();
    expect(visibleRows(element)).toHaveLength(2);
    expect(rows(element)[2]?.hidden).toBe(true);
    expect(element.querySelector("[data-page-status]")?.textContent).toBe("1 / 2");
  });

  it("点击可排序表头循环升序/降序，同步 aria-sort 并派发 change", async () => {
    const element = renderTable();
    await flush();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    const scoreHeader = required(element.querySelector('[data-column="score"]'));

    click(scoreHeader);
    expect(visibleRows(element)[0]?.textContent).toContain("Carol");
    expect(scoreHeader.getAttribute("aria-sort")).toBe("ascending");

    click(scoreHeader);
    expect(visibleRows(element)[0]?.textContent).toContain("Bart");
    expect(scoreHeader.getAttribute("aria-sort")).toBe("descending");
    expect((required(onChange.mock.calls.at(-1))[0] as CustomEvent).detail).toMatchObject({
      sort: "score",
      direction: "descending",
    });
  });

  it("搜索过滤后回到第一页，分页按钮浏览剩余结果且焦点保持", async () => {
    const element = renderTable();
    await flush();
    const search = required(element.querySelector("[data-search]") as HTMLInputElement | null);
    search.focus();
    search.value = "a";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    expect(element.getAttribute("page")).toBe("1");
    expect(visibleRows(element)).toHaveLength(2);
    expect(document.activeElement).toBe(search);

    const next = required(element.querySelector("[data-next]") as HTMLButtonElement | null);
    next.click();
    expect(visibleRows(element)).toHaveLength(1);
    expect(visibleRows(element)[0]?.textContent).toContain("Carol");
    expect(element.getAttribute("page")).toBe("2");
  });

  it("selectable 时通过复选框选择行，同步 selected、aria-selected 与全选状态", async () => {
    const selectableMarkup = tableMarkup(true).replace(
      '<tr data-row-id="1" aria-selected="false">',
      '<tr data-row-id="1" aria-selected="false"><td data-select-cell><input type="checkbox" data-select-row="1" aria-label="选择该行"></td>',
    );
    const element = renderTable(`selectable page-size="2" label="成员表"`, selectableMarkup);
    await flush();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    const checkbox = required(
      element.querySelector('[data-select-row="1"]') as HTMLInputElement | null,
    );

    checkbox.click();
    expect(element.getAttribute("selected")).toBe("1");
    expect(element.querySelector('[data-row-id="1"]')?.getAttribute("aria-selected")).toBe("true");
    expect((required(onChange.mock.calls.at(-1))[0] as CustomEvent).detail.selected).toEqual(["1"]);
  });

  it("旧声明式数据节点在客户端迁移为真实 table", async () => {
    const element = renderTable(`searchable page-size="2" label="成员表"`, legacyMarkup);
    await flush();
    expect(element.shadowRoot).toBeNull();
    expect(element.querySelector("table[data-table]")).not.toBeNull();
    expect(element.querySelector("tbody")?.textContent).toContain("Bart");
    expect(element.querySelector("matt-data-row")).toBeNull();
  });
});
