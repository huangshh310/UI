import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ScheduledRuns, type ScheduledTask } from "../../index.js";

const TASKS: ScheduledTask[] = [
  { id: "t1", title: "升级 React 19", usage: 30, agent: "编码代理", at: { day: 0, session: 0 } },
  { id: "t2", title: "迁移 OAuth 2.1", usage: 140, agent: "编码代理", detail: "跨时段大任务" },
  { id: "t3", title: "生成季度指标", usage: 40, agent: "分析代理" },
];

afterEach(cleanup);

describe("ScheduledRuns", () => {
  it("在自动模式下按配额跨时段拆分大任务并支持切换手动排期与代理筛选", () => {
    render(<ScheduledRuns tasks={TASKS} now={{ day: 0, session: 1 }} defaultMode="auto" />);

    expect(screen.getByText("全部任务已排期")).toBeDefined();
    expect(screen.getByText("1/2")).toBeDefined();
    expect(screen.getByText("2/2")).toBeDefined();

    fireEvent.click(screen.getByRole("radio", { name: "手动" }));
    expect(screen.getByText("2")).toBeDefined();

    const filterBtn = screen.getByRole("button", { name: "分析代理" });
    fireEvent.click(filterBtn);
    expect(filterBtn.getAttribute("aria-pressed")).toBe("true");
  });
});
