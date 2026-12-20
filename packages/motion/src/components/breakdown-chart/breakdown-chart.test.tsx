import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  BreakdownChart,
  type BreakdownDimension,
  type BreakdownMeasure,
  type BreakdownRecord,
} from "./index.js";

afterEach(cleanup);

const DIMENSIONS: readonly BreakdownDimension[] = [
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
];

const MEASURES: readonly BreakdownMeasure[] = [
  { key: "count", label: "任务数", unit: "项任务" },
  { key: "points", label: "故事点", unit: "点", field: "points" },
];

const RECORDS: readonly BreakdownRecord[] = [
  { status: "todo", priority: "urgent", points: 5 },
  { status: "todo", priority: "low", points: 2 },
  { status: "done", priority: "urgent", points: 8 },
  { status: "done", priority: "low", points: 3 },
  { status: "done", priority: "low", points: 4 },
];

describe("BreakdownChart", () => {
  it("聚合指标与堆叠维度，支持切换指标、图例过滤与显示全部恢复", () => {
    render(
      <BreakdownChart
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        dimensions={DIMENSIONS}
        measures={MEASURES}
        records={RECORDS}
        title="迭代 24"
      />,
    );

    expect(screen.getByText("迭代 24")).toBeDefined();
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeDefined();

    const lowLegend = screen.getByRole("button", { name: "低" });
    fireEvent.click(lowLegend);
    expect(lowLegend.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "已完成：1 项任务" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "显示全部" }));
    expect(screen.getByRole("button", { name: "已完成：3 项任务" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /指标：任务数/ }));
    fireEvent.click(screen.getByRole("button", { name: "故事点" }));
    expect(screen.getByRole("button", { name: "已完成：15 点" })).toBeDefined();
  });

  it("当分组维度与堆叠维度冲突时自动重置堆叠为无，并支持柱体聚焦展示明细浮层", () => {
    render(
      <BreakdownChart
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        dimensions={DIMENSIONS}
        measures={MEASURES}
        records={RECORDS}
      />,
    );

    const doneBar = screen.getByRole("button", { name: "已完成：3 项任务" });
    fireEvent.focus(doneBar);
    expect(screen.getByRole("status").textContent).toContain("已完成");

    fireEvent.click(screen.getByRole("button", { name: /分组：状态/ }));
    fireEvent.click(screen.getByRole("button", { name: "优先级" }));
    expect(screen.getByText("选择堆叠维度以拆分柱状图")).toBeDefined();
  });
});
