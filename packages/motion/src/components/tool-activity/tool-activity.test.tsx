import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolActivity, type ActivityDay, type ActivityTool } from "../../index.js";

const TOOLS: ActivityTool[] = [
  { id: "search", name: "网页检索" },
  { id: "sql", name: "SQL 查询" },
];

const DAYS: ActivityDay[] = [
  { label: "14日", counts: { search: 12, sql: 4 } },
  { label: "15日", counts: { search: 30, sql: 8 } },
];

afterEach(cleanup);

describe("ToolActivity", () => {
  it("汇总总调用与今日次数，支持点击圆点查看单日工具详情与动作回调", () => {
    const onAction = vi.fn<() => void>();
    render(<ToolActivity tools={TOOLS} days={DAYS} onAction={onAction} />);

    expect(screen.getByText("54")).toBeDefined();
    expect(screen.getByText("38")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "网页检索，15日，30 次调用" }));
    expect(screen.getByText("网页检索 · 15日 · 30 次调用")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "查看" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
