/** matt-data-table 的行为规约：声明式数据层、排序、搜索与分页。 */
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

const renderTable = () => {
  document.body.innerHTML = `
    <matt-data-table searchable page-size="2" label="成员表">
      <matt-data-column key="name" header="成员" sortable></matt-data-column>
      <matt-data-column key="score" header="评分" sortable align="right"></matt-data-column>
      <matt-data-row id="1">
        <matt-data-cell key="name">Bart</matt-data-cell>
        <matt-data-cell key="score">95</matt-data-cell>
      </matt-data-row>
      <matt-data-row id="2">
        <matt-data-cell key="name">Alice</matt-data-cell>
        <matt-data-cell key="score">80</matt-data-cell>
      </matt-data-row>
      <matt-data-row id="3">
        <matt-data-cell key="name">Carol</matt-data-cell>
        <matt-data-cell key="score">70</matt-data-cell>
      </matt-data-row>
    </matt-data-table>
  `;
  return required(document.querySelector("matt-data-table"));
};

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

const rowText = (element: Element) =>
  [...(element.shadowRoot?.querySelectorAll("tbody tr") ?? [])].map((row) => row.textContent ?? "");

describe("matt-data-table", () => {
  it("点击可排序表头循环升序/降序，同步 aria-sort 并派发 change", async () => {
    const element = renderTable();
    await flush();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    const scoreHeader = required(element.shadowRoot?.querySelector('[data-column="score"]'));

    expect(rowText(element)[0]).toContain("Bart");
    scoreHeader.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush();
    expect(rowText(element).map((row) => row.trim())).toEqual([
      expect.stringContaining("Carol"),
      expect.stringContaining("Alice"),
    ]);
    const ascendingHeader = required(element.shadowRoot?.querySelector('[data-column="score"]'));
    expect(ascendingHeader.getAttribute("aria-sort")).toBe("ascending");

    ascendingHeader.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush();
    expect(rowText(element)[0]).toContain("Bart");
    const descendingHeader = required(element.shadowRoot?.querySelector('[data-column="score"]'));
    expect(descendingHeader.getAttribute("aria-sort")).toBe("descending");
    expect((required(onChange.mock.calls.at(-1))[0] as CustomEvent).detail).toMatchObject({
      sort: "score",
      direction: "descending",
    });
  });

  it("搜索过滤后回到第一页，分页按钮浏览剩余结果", async () => {
    const element = renderTable();
    await flush();
    const search = required(
      element.shadowRoot?.querySelector('[part="search"]') as HTMLInputElement | null,
    );
    search.value = "a";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    expect(rowText(element)).toHaveLength(2);
    expect(rowText(element)[0]).toContain("Bart");

    const next = required(
      element.shadowRoot?.querySelector('[part="next"]') as HTMLButtonElement | null,
    );
    next.click();
    await flush();
    expect(rowText(element)).toHaveLength(1);
    expect(rowText(element)[0]).toContain("Carol");
    expect(element.getAttribute("page")).toBe("2");
  });
  it("连续输入搜索词时焦点保持在搜索框", async () => {
    const element = renderTable();
    await flush();
    const search = required(
      element.shadowRoot?.querySelector('[part="search"]') as HTMLInputElement | null,
    );
    search.focus();
    search.value = "a";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    const active = element.shadowRoot?.activeElement as HTMLInputElement | null;
    active?.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();

    expect(element.shadowRoot?.activeElement?.getAttribute("part")).toBe("search");
  });
  it("label 作为文本属性处理，不注入额外 markup", async () => {
    document.body.innerHTML = `
      <matt-data-table label='成员表"><img src=x>'>
        <matt-data-column key="name" header="成员"></matt-data-column>
        <matt-data-row id="1"><matt-data-cell key="name">Bart</matt-data-cell></matt-data-row>
      </matt-data-table>
    `;
    const element = required(document.querySelector("matt-data-table"));
    await flush();

    expect(element.shadowRoot?.querySelector("img")).toBeNull();
    expect(element.shadowRoot?.querySelector("table")?.getAttribute("aria-label")).toBe(
      '成员表"><img src=x>',
    );
  });
});

describe("matt-data-table selection", () => {
  it("selectable 时通过复选框选择行，同步 selected 并派发 change", async () => {
    document.body.innerHTML = `
      <matt-data-table selectable label="成员表">
        <matt-data-column key="name" header="成员"></matt-data-column>
        <matt-data-row id="1"><matt-data-cell key="name">Bart</matt-data-cell></matt-data-row>
        <matt-data-row id="2"><matt-data-cell key="name">Alice</matt-data-cell></matt-data-row>
      </matt-data-table>
    `;
    const element = required(document.querySelector("matt-data-table"));
    await flush();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    const rowCheckbox = required(
      element.shadowRoot?.querySelector('[data-select-row="1"]') as HTMLInputElement | null,
    );
    rowCheckbox.click();
    await flush();

    expect(element.getAttribute("selected")).toBe("1");
    const row = required(element.shadowRoot?.querySelector('[data-row-id="1"]'));
    expect(row.getAttribute("aria-selected")).toBe("true");
    expect((required(onChange.mock.calls.at(-1))[0] as CustomEvent).detail.selected).toEqual(["1"]);

    const allCheckbox = required(
      element.shadowRoot?.querySelector("[data-select-all]") as HTMLInputElement | null,
    );
    allCheckbox.click();
    await flush();
    expect(element.getAttribute("selected")).toBe("1,2");
    const syncedAllCheckbox = required(
      element.shadowRoot?.querySelector("[data-select-all]") as HTMLInputElement | null,
    );
    expect(syncedAllCheckbox.indeterminate).toBe(false);
  });
});
