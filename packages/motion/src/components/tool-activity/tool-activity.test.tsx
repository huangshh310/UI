/** ToolActivity 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolActivity, type ToolActivityData, type ToolActivitySelection } from "../../index.js";

const DATA: ToolActivityData = {
  tools: [
    { id: "search", name: "网页检索" },
    { id: "sql", name: "SQL 查询" },
  ],
  days: [
    { label: "14日", counts: { search: 12, sql: 4 } },
    { label: "15日", counts: { search: 30, sql: 8 } },
  ],
};

interface UsageRow {
  tool: string;
  date: string;
  calls: number;
}

afterEach(cleanup);

describe("ToolActivity", () => {
  it("汇总总调用与今日次数，点击圆点下钻并回调选中值，动作按钮触发 onAction", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<() => void>();
    const onSelectedChange = vi.fn<(selection: ToolActivitySelection | null) => void>();
    render(<ToolActivity data={DATA} onAction={onAction} onSelectedChange={onSelectedChange} />);

    expect(screen.getByText("54")).toBeDefined();
    expect(screen.getByText("38")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "网页检索，15日，30 次调用" }));
    expect(screen.getByText("网页检索 · 15日 · 30 次调用")).toBeDefined();
    expect(onSelectedChange).toHaveBeenLastCalledWith({ toolId: "search", dayIndex: 1 });

    await user.keyboard("{ArrowDown}");
    expect(onSelectedChange).toHaveBeenLastCalledWith({ toolId: "sql", dayIndex: 1 });

    await user.click(screen.getByRole("button", { name: "查看" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("未提供 onAction 时不渲染动作按钮", () => {
    render(<ToolActivity data={DATA} />);
    expect(screen.queryByRole("button", { name: "查看" })).toBeNull();
  });

  it("通过 adapter 把扁平的调用记录转换为数据模型", () => {
    const rows: UsageRow[] = [
      { tool: "git", date: "周一", calls: 3 },
      { tool: "git", date: "周二", calls: 7 },
    ];
    render(
      <ToolActivity
        data={rows}
        adapter={(source: UsageRow[]) => ({
          tools: [{ id: "git", name: "Git" }],
          days: source.map((row) => ({ label: row.date, counts: { [row.tool]: row.calls } })),
        })}
      />,
    );
    expect(screen.getByRole("button", { name: "Git，周二，7 次调用" })).toBeDefined();
    expect(screen.getByText("10")).toBeDefined();
  });

  it("受控 selected 由外部驱动，内部点击只回调不改动", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn<(selection: ToolActivitySelection | null) => void>();
    const { rerender } = render(
      <ToolActivity
        data={DATA}
        selected={{ toolId: "sql", dayIndex: 0 }}
        onSelectedChange={onSelectedChange}
      />,
    );
    expect(screen.getByText("SQL 查询 · 14日 · 4 次调用")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "网页检索，14日，12 次调用" }));
    expect(onSelectedChange).toHaveBeenCalledWith({ toolId: "search", dayIndex: 0 });
    expect(screen.getByText("SQL 查询 · 14日 · 4 次调用")).toBeDefined();

    rerender(<ToolActivity data={DATA} selected={null} onSelectedChange={onSelectedChange} />);
    expect(screen.queryByText("SQL 查询 · 14日 · 4 次调用")).toBeNull();
  });

  it("空、加载与错误态保留标题，状态文案可经 labels 覆盖，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ToolActivity title="研究代理" labels={{ empty: "还没有调用记录" }} />,
    );
    expect(screen.getByText("研究代理")).toBeDefined();
    expect(screen.getByText("还没有调用记录")).toBeDefined();

    rerender(<ToolActivity status="loading" labels={{ loading: "统计中" }} />);
    expect(screen.getByText("统计中")).toBeDefined();
    expect(screen.getByText("工具活跃度")).toBeDefined();

    rerender(<ToolActivity data={DATA} status="error" error="统计服务异常" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("统计服务异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 与 formatValue 覆盖内部文案和计数格式", () => {
    render(
      <ToolActivity
        data={DATA}
        unit="calls"
        onAction={() => {}}
        formatValue={(value) => `#${value}`}
        labels={{
          action: "Details",
          today: "Today",
          cell: (tool, day, count, unit) => `${tool} ${day} ${count} ${unit}`,
        }}
      />,
    );
    expect(screen.getByRole("button", { name: "Details" })).toBeDefined();
    expect(screen.getByText("Today")).toBeDefined();
    expect(screen.getByText("#38")).toBeDefined();
    expect(screen.getByRole("button", { name: "SQL 查询 14日 #4 calls" })).toBeDefined();
  });
});
