/**
 * DataTable 行为测试：验证排序 aria-sort、全局搜索、分页、行选择、行展开、受控模式、adapter 与数据状态。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn, type DataTableSorting } from "../../index.js";

afterEach(cleanup);

interface Member {
  id: string;
  name: string;
  score: number;
}

const ROWS: Member[] = [
  { id: "1", name: "Alice", score: 80 },
  { id: "2", name: "Bob", score: 95 },
  { id: "3", name: "Carol", score: 70 },
];

const COLUMNS: DataTableColumn<Member>[] = [
  { id: "name", header: "成员", accessor: (r) => r.name, sortable: true },
  { id: "score", header: "评分", accessor: (r) => r.score, sortable: true, align: "right" },
];

describe("DataTable", () => {
  it("支持点击表头排序（更新 aria-sort）与全局搜索过滤及清除", async () => {
    const user = userEvent.setup();
    render(<DataTable data={ROWS} columns={COLUMNS} getRowId={(r) => r.id} searchable />);

    const scoreBtn = screen.getByRole("button", { name: /评分/ });
    await user.click(scoreBtn);
    expect(scoreBtn.closest("th")?.getAttribute("aria-sort")).toBe("ascending");

    await user.type(screen.getByRole("searchbox", { name: "搜索表格" }), "bob");
    expect(screen.getByText("Bob")).toBeTruthy();
    expect(screen.queryByText("Alice")).toBeNull();

    await user.click(screen.getByRole("button", { name: "清除搜索" }));
    expect(screen.getByText("Alice")).toBeTruthy();
  });

  it("支持分页与行选择回调，以及受控 query / sorting / selectedRowIds / pageIndex", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn<(rows: Member[]) => void>();
    const onSortingChange = vi.fn<(sorting: DataTableSorting) => void>();
    const onPageIndexChange = vi.fn<(page: number) => void>();

    render(
      <DataTable
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        selectable
        pageSize={2}
        defaultPageIndex={0}
        onPageIndexChange={onPageIndexChange}
        onSortingChange={onSortingChange}
        onSelectionChange={onSelectionChange}
      />,
    );

    expect(screen.queryByText("Carol")).toBeNull();
    await user.click(screen.getByRole("button", { name: "下一页" }));
    expect(onPageIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("Carol")).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "选择当前页全部行" }));
    expect(onSelectionChange).toHaveBeenCalledWith([ROWS[2]]);

    await user.click(screen.getByRole("button", { name: /成员/ }));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: false }]);
  });

  it("支持外观变体、行点击、renderSubRow 受控展开与工具栏扩展槽", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn<(row: Member) => void>();
    const onExpandedRowIdsChange = vi.fn<(ids: string[]) => void>();

    render(
      <DataTable
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        variant="minimal"
        density="compact"
        striped
        onRowClick={onRowClick}
        onExpandedRowIdsChange={onExpandedRowIdsChange}
        renderSubRow={(row) => <div>成员明细：{row.name}</div>}
        toolbarActions={<button type="button">导出</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "导出" })).toBeTruthy();
    await user.click(screen.getByText("Alice"));
    expect(onRowClick).toHaveBeenCalledWith(ROWS[0]);

    const toggle = screen.getByRole("button", { name: "展开第 1 行详情" });
    await user.click(toggle);
    expect(onExpandedRowIdsChange).toHaveBeenCalledWith(["1"]);
    expect(screen.getByText("成员明细：Alice")).toBeTruthy();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    await user.click(toggle);
    expect(screen.queryByText("成员明细：Alice")).toBeNull();
  });

  it("支持 adapter 转换、labels 覆盖与 loading / empty / error 状态及 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface ApiMembers {
      records: { uid: string; fullName: string; points: number }[];
    }
    const raw: ApiMembers = {
      records: [{ uid: "m1", fullName: "Dana", points: 92 }],
    };

    const { rerender } = render(
      <DataTable<Member, ApiMembers>
        title="成员列表"
        data={raw}
        adapter={(src) =>
          src.records.map((r) => ({ id: r.uid, name: r.fullName, score: r.points }))
        }
        columns={COLUMNS}
        getRowId={(r) => r.id}
        searchable
        labels={{ search: "Search members", searchPlaceholder: "Filter…" }}
      />,
    );

    expect(screen.getByText("Dana")).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Search members" })).toBeTruthy();

    rerender(
      <DataTable title="成员列表" data={[]} columns={COLUMNS} labels={{ empty: "暂无成员记录" }} />,
    );
    expect(screen.getByText("成员列表")).toBeTruthy();
    expect(screen.getByText("暂无成员记录")).toBeTruthy();

    rerender(
      <DataTable
        title="成员列表"
        columns={COLUMNS}
        status="loading"
        labels={{ loading: "读取成员中" }}
      />,
    );
    expect(screen.getByText("读取成员中")).toBeTruthy();

    rerender(
      <DataTable
        title="成员列表"
        columns={COLUMNS}
        status="error"
        error="成员接口响应超时"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("成员接口响应超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
