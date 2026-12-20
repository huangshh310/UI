import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentFindings, type Finding } from "../../index.js";

afterEach(cleanup);
const agents = [
  { id: "a", name: "复核", done: 5, total: 5 },
  { id: "b", name: "测试", done: 2, total: 4, step: "回放" },
];
const findings: Finding[] = [
  { id: "1", agentId: "a", severity: "critical", title: "余额异常", at: 1000 },
  { id: "3", agentId: "b", severity: "note", title: "重复计算", at: 121000 },
  { id: "2", agentId: "b", severity: "warning", title: "缺少断言", at: 112000 },
];
const feed = () => within(screen.getByRole("list", { name: "最新发现" }));

describe("AgentFindings", () => {
  it("按时间倒序截取，计数包含窗口外的发现，使用传入的时钟", () => {
    render(<AgentFindings data={{ agents: agents, findings: findings }} rows={2} now={121000} />);
    const [recent, previous] = feed().getAllByRole("listitem");
    expect(recent?.textContent).toMatch(/提示.*重复计算.*刚刚/);
    expect(previous?.textContent).toMatch(/警告.*缺少断言.*9秒/);
    expect(feed().queryByText("余额异常")).toBeNull();
    expect(screen.getByText("7/9 项检查")).toBeTruthy();
    expect(screen.getByRole("button", { name: /复核/ }).textContent).toMatch(/已完成.*1严重/);
    expect(screen.getByRole("button", { name: /测试/ }).textContent).toMatch(/回放.*1警告/);
  });

  it("先筛选后限制行数，键盘打开原始记录，再次选择恢复全部", async () => {
    const user = userEvent.setup();
    const opened: Finding[] = [];
    render(
      <AgentFindings
        data={{ agents: agents, findings: findings }}
        rows={1}
        now={121000}
        onOpen={(item) => opened.push(item)}
      />,
    );
    await user.tab();
    await user.keyboard(" ");
    const active = screen.getByRole("button", { pressed: true });
    expect(active.textContent).toContain("复核");
    const entry = feed().getByRole("button", { name: /余额异常/ });
    expect(entry.textContent).toContain("2分钟");
    entry.focus();
    await user.keyboard("{Enter}");
    expect(opened[0]).toBe(findings[0]);
    await user.click(active);
    expect(feed().getByText("重复计算")).toBeTruthy();
  });

  it("空筛选接收新发现，移除所选智能体后显示其他结果", async () => {
    const user = userEvent.setup();
    const view = render(
      <AgentFindings data={{ agents: agents, findings: findings.slice(1) }} now={121000} />,
    );
    await user.click(screen.getByRole("button", { name: /复核/ }));
    expect(feed().getByText("暂无发现")).toBeTruthy();
    view.rerender(<AgentFindings data={{ agents: agents, findings: findings }} now={121000} />);
    expect(feed().getByText("余额异常")).toBeTruthy();
    view.rerender(
      <AgentFindings
        data={{ agents: agents.slice(1), findings: findings.slice(1) }}
        now={121000}
      />,
    );
    expect(feed().getByText("缺少断言")).toBeTruthy();
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
  });
  it("通过 adapter 转换自有结构，并支持受控筛选", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    interface Report {
      workers: { key: string; label: string; finished: number; planned: number }[];
    }
    render(
      <AgentFindings
        data={{ workers: [{ key: "a", label: "复核", finished: 1, planned: 3 }] }}
        adapter={(report: Report) => ({
          agents: report.workers.map((w) => ({
            id: w.key,
            name: w.label,
            done: w.finished,
            total: w.planned,
          })),
          findings: [],
        })}
        filter={null}
        onFilterChange={(id) => changes.push(id)}
        now={0}
      />,
    );
    expect(screen.getByText("1/3 项检查")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /复核/ }));
    expect(changes).toEqual(["a"]);
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
  });

  it("空、加载与错误态保留标题，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const retries: number[] = [];
    const view = render(<AgentFindings labels={{ empty: "尚未开始检查", title: "Checks" }} />);
    expect(screen.getByText("尚未开始检查")).toBeTruthy();
    expect(screen.getByText("Checks")).toBeTruthy();
    view.rerender(<AgentFindings status="loading" />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    view.rerender(
      <AgentFindings status="error" error="检查服务异常" onRetry={() => retries.push(1)} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("检查服务异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toEqual([1]);
  });

  it("相对时间与严重程度文案可覆盖", () => {
    render(
      <AgentFindings
        data={{ agents, findings }}
        now={121000}
        labels={{
          latest: "Latest",
          severity: { critical: "Critical", warning: "Warning", note: "Note" },
          relativeTime: (seconds) => `${seconds}s ago`,
        }}
      />,
    );
    const list = within(screen.getByRole("list", { name: "Latest" }));
    expect(list.getAllByRole("listitem")[1]?.textContent).toMatch(/Warning.*缺少断言.*9s ago/);
  });
});
