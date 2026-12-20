import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BreakdownChart,
  type BreakdownChartData,
  type BreakdownSliceSelection,
} from "../../index.js";

afterEach(cleanup);

const DATA: BreakdownChartData = {
  dimensions: [
    {
      key: "status",
      label: "状态",
      values: [
        { value: "todo", label: "待办" },
        { value: "done", label: "已完成" },
      ],
    },
    {
      key: "priority",
      label: "优先级",
      values: [
        { value: "urgent", label: "紧急" },
        { value: "low", label: "低" },
      ],
    },
  ],
  measures: [
    { key: "count", label: "任务数", unit: "项任务" },
    { key: "points", label: "故事点", unit: "点", field: "points" },
  ],
  records: [
    { status: "todo", priority: "urgent", points: 5 },
    { status: "todo", priority: "low", points: 2 },
    { status: "done", priority: "urgent", points: 8 },
    { status: "done", priority: "low", points: 3 },
    { status: "done", priority: "low", points: 4 },
  ],
};

interface IncidentReportApi {
  items: { region: string; severity: string; minutes: number }[];
}

describe("BreakdownChart", () => {
  it("聚合指标与堆叠维度，支持切换指标、图例过滤与显示全部恢复", async () => {
    const user = userEvent.setup();
    render(
      <BreakdownChart
        data={DATA}
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        title="迭代 24"
      />,
    );

    expect(screen.getByText("迭代 24")).toBeTruthy();
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeTruthy();

    const lowLegend = screen.getByRole("button", { name: "低" });
    await user.click(lowLegend);
    expect(lowLegend.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "已完成：1 项任务" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "显示全部" }));
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /指标：任务数/ }));
    await user.click(screen.getByRole("button", { name: "故事点" }));
    expect(screen.getByRole("button", { name: "已完成：15 点" })).toBeTruthy();
  });

  it("当分组维度与堆叠维度冲突时自动重置堆叠为无，并支持柱体聚焦与点击回调", async () => {
    const user = userEvent.setup();
    const onSliceSelect = vi.fn<(sel: BreakdownSliceSelection) => void>();
    render(
      <BreakdownChart
        data={DATA}
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        onSliceSelect={onSliceSelect}
      />,
    );

    const doneBar = screen.getByRole("button", { name: "已完成：3 项任务" });
    fireEvent.focus(doneBar);
    expect(screen.getByRole("status").textContent).toContain("已完成");

    await user.click(doneBar);
    expect(onSliceSelect).toHaveBeenCalledWith({
      sliceKey: "status",
      value: "done",
      label: "已完成",
      total: 3,
    });

    await user.click(screen.getByRole("button", { name: /分组：状态/ }));
    await user.click(screen.getByRole("button", { name: "优先级" }));
    expect(screen.getByText("选择堆叠维度以拆分柱状图")).toBeTruthy();
  });

  it("支持受控维度与隐藏图例状态", async () => {
    const user = userEvent.setup();
    const onMeasureChange = vi.fn<(key: string) => void>();
    const onHiddenSegmentsChange = vi.fn<(segments: string[]) => void>();

    render(
      <BreakdownChart
        data={DATA}
        measure="count"
        slice="status"
        segment="priority"
        hiddenSegments={[]}
        onMeasureChange={onMeasureChange}
        onHiddenSegmentsChange={onHiddenSegmentsChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "低" }));
    expect(onHiddenSegmentsChange).toHaveBeenCalledWith(["low"]);
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /指标：任务数/ }));
    await user.click(screen.getByRole("button", { name: "故事点" }));
    expect(onMeasureChange).toHaveBeenCalledWith("points");
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeTruthy();
  });

  it("通过 adapter 转换自有接口数据，并支持 formatValue 与 labels 覆盖", () => {
    const api: IncidentReportApi = {
      items: [
        { region: "us", severity: "p1", minutes: 45 },
        { region: "eu", severity: "p2", minutes: 15 },
      ],
    };

    render(
      <BreakdownChart
        title="Downtime"
        data={api}
        adapter={(res: IncidentReportApi) => ({
          dimensions: [
            {
              key: "region",
              label: "Region",
              values: [
                { value: "us", label: "US" },
                { value: "eu", label: "EU" },
              ],
            },
            {
              key: "severity",
              label: "Severity",
              values: [
                { value: "p1", label: "P1" },
                { value: "p2", label: "P2" },
              ],
            },
          ],
          measures: [{ key: "downtime", label: "Downtime", unit: "min", field: "minutes" }],
          records: res.items,
        })}
        formatValue={(v) => `${v}m`}
        labels={{
          measure: "Metric",
          slice: "Group by",
          segment: "Stack by",
          barAria: (label, value) => `${label}: ${value}`,
        }}
      />,
    );

    expect(screen.getByText("Metric")).toBeTruthy();
    expect(screen.getByRole("button", { name: "US: 45m" })).toBeTruthy();
  });

  it("缺失数据时展示空态，支持 loading、error 与 onRetry 并保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <BreakdownChart title="迭代 24" labels={{ empty: "暂无迭代记录" }} />,
    );
    expect(screen.getByText("迭代 24")).toBeTruthy();
    expect(screen.getByText("暂无迭代记录")).toBeTruthy();

    rerender(<BreakdownChart title="迭代 24" status="loading" />);
    expect(
      screen
        .getByText("迭代 24")
        .closest("[data-slot='breakdown-chart']")
        ?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(
      <BreakdownChart title="迭代 24" status="error" error="统计查询超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("统计查询超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
