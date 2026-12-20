/**
 * AdvancedDataTable 单元测试：验证分面筛选、列显隐、行密度切换、行点击、批量操作栏、CSV 导出、
 * adapter 转换、数据状态、labels 覆盖与受控视图状态。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AdvancedDataTable,
  type AdvancedTableColumn,
  type AdvancedTableFacet,
} from "../../index.js";

afterEach(cleanup);

interface Pkg {
  id: string;
  name: string;
  status: "stable" | "beta";
  size: string;
}

const DATA: Pkg[] = [
  { id: "1", name: "@matt-ui/tokens", status: "stable", size: "4 KB" },
  { id: "2", name: "@matt-ui/ui", status: "stable", size: "18 KB" },
  { id: "3", name: "@matt-ui/motion", status: "beta", size: "12 KB" },
];

const COLS: AdvancedTableColumn<Pkg>[] = [
  { id: "name", header: "包名", accessor: (r) => r.name, sortable: true, hideable: false },
  { id: "status", header: "状态", accessor: (r) => r.status },
  { id: "size", header: "体积", accessor: (r) => r.size, align: "right" },
];

const FACETS: AdvancedTableFacet<Pkg>[] = [
  {
    id: "status",
    label: "状态",
    getValue: (r) => r.status,
    options: [
      { value: "stable", label: "稳定" },
      { value: "beta", label: "测试" },
    ],
  },
];

describe("AdvancedDataTable", () => {
  it("支持分面筛选、列显隐开关与 CSV 导出", async () => {
    const user = userEvent.setup();
    const onExportCsv = vi.fn<(csv: string, rows: Pkg[]) => void>();

    render(
      <AdvancedDataTable
        data={DATA}
        columns={COLS}
        getRowId={(r) => r.id}
        facets={FACETS}
        onExportCsv={onExportCsv}
      />,
    );

    await user.click(screen.getByRole("button", { name: /状态/ }));
    const betaOption = await screen.findByRole("button", { name: /测试/ });
    await user.click(betaOption);
    expect(screen.getByText("@matt-ui/motion")).toBeTruthy();
    expect(screen.queryByText("@matt-ui/tokens")).toBeNull();

    await user.click(screen.getByRole("button", { name: "导出 CSV" }));
    expect(onExportCsv).toHaveBeenCalledTimes(1);
    expect(onExportCsv.mock.calls[0]?.[0]).toContain("@matt-ui/motion");

    await user.click(screen.getByRole("button", { name: /重置/ }));
    expect(screen.getByText("@matt-ui/tokens")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /列显隐/ }));
    const sizeToggle = await screen.findByRole("checkbox", { name: "体积" });
    await user.click(sizeToggle);
    expect(screen.queryByRole("columnheader", { name: "体积" })).toBeNull();
  });

  it("支持密度切换、多选批量操作、行点击与外观变体", async () => {
    const user = userEvent.setup();
    const onArchive = vi.fn<(rows: Pkg[]) => void>();
    const onRowClick = vi.fn<(row: Pkg) => void>();

    render(
      <AdvancedDataTable
        variant="minimal"
        striped
        data={DATA}
        columns={COLS}
        getRowId={(r) => r.id}
        onRowClick={onRowClick}
        batchActions={[
          { id: "archive", label: "归档所选", tone: "destructive", onAction: onArchive },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "紧凑" }));
    expect(screen.getByRole("button", { name: "紧凑" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByText("@matt-ui/tokens"));
    expect(onRowClick).toHaveBeenCalledWith(DATA[0]);

    await user.click(screen.getByRole("checkbox", { name: "选择第 1 行" }));
    await user.click(screen.getByRole("button", { name: "归档所选" }));
    expect(onArchive).toHaveBeenCalledWith([DATA[0]]);
  });

  it("通过 adapter 把自有接口数据转换为行数据", () => {
    interface PkgResponse {
      packages: { key: string; label: string; channel: string; bytes: number }[];
    }
    const response: PkgResponse = {
      packages: [{ key: "9", label: "@matt-ui/cli", channel: "beta", bytes: 2048 }],
    };
    render(
      <AdvancedDataTable
        data={response}
        adapter={(source: PkgResponse): Pkg[] =>
          source.packages.map((row) => ({
            id: row.key,
            name: row.label,
            status: row.channel === "beta" ? "beta" : "stable",
            size: `${row.bytes / 1024} KB`,
          }))
        }
        columns={COLS}
      />,
    );
    expect(screen.getByText("@matt-ui/cli")).toBeTruthy();
    expect(screen.getByText("2 KB")).toBeTruthy();
  });

  it("空、加载与错误态保持工具栏可见，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(
      <AdvancedDataTable title="包" columns={COLS} labels={{ empty: "还没有发布的包" }} />,
    );
    expect(screen.getByText("还没有发布的包")).toBeTruthy();

    rerender(<AdvancedDataTable title="包" columns={COLS} status="loading" />);
    const root = container.querySelector('[data-slot="advanced-data-table"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("searchbox", { name: "搜索高级表格" })).toBeTruthy();

    rerender(
      <AdvancedDataTable
        title="包"
        columns={COLS}
        status="error"
        error="仓库不可用"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("仓库不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控搜索、密度与分页只回调使用者，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const queries: string[] = [];
    const densities: string[] = [];
    const pages: number[] = [];
    render(
      <AdvancedDataTable
        data={DATA}
        columns={COLS}
        getRowId={(r) => r.id}
        pageSize={2}
        query=""
        onQueryChange={(query) => queries.push(query)}
        density="normal"
        onDensityChange={(density) => densities.push(density)}
        pageIndex={0}
        onPageIndexChange={(page) => pages.push(page)}
        labels={{ densityCompact: "Compact", nextPage: "Next", page: (p, n) => `Page ${p}/${n}` }}
      />,
    );

    await user.type(screen.getByRole("searchbox"), "u");
    expect(queries).toEqual(["u"]);
    expect(screen.getByText("@matt-ui/tokens")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Compact" }));
    expect(densities).toEqual(["compact"]);
    expect(screen.getByRole("button", { name: "Compact" }).getAttribute("aria-pressed")).toBe(
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(pages).toEqual([1]);
    expect(screen.getByText("Page 1/2")).toBeTruthy();
  });

  it("行选择与隐藏列支持非受控初始值并回调变化", async () => {
    const user = userEvent.setup();
    const selections: string[][] = [];
    const onArchive = vi.fn<(rows: Pkg[]) => void>();
    render(
      <AdvancedDataTable
        data={DATA}
        columns={COLS}
        getRowId={(r) => r.id}
        defaultHiddenColumns={["size"]}
        defaultSelectedRowIds={["2"]}
        onSelectedRowIdsChange={(ids) => selections.push(ids)}
        batchActions={[{ id: "archive", label: "归档所选", onAction: onArchive }]}
      />,
    );
    expect(screen.queryByRole("columnheader", { name: "体积" })).toBeNull();

    await user.click(screen.getByRole("checkbox", { name: "选择第 1 行" }));
    expect(selections).toEqual([["1", "2"]]);
    await user.click(screen.getByRole("button", { name: "归档所选" }));
    expect(onArchive).toHaveBeenCalledWith([DATA[0], DATA[1]]);
  });
});
