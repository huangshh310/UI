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
    render(<AgentFindings agents={agents} findings={findings} rows={2} now={121000} />);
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
        agents={agents}
        findings={findings}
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
      <AgentFindings agents={agents} findings={findings.slice(1)} now={121000} />,
    );
    await user.click(screen.getByRole("button", { name: /复核/ }));
    expect(feed().getByText("暂无发现")).toBeTruthy();
    view.rerender(<AgentFindings agents={agents} findings={findings} now={121000} />);
    expect(feed().getByText("余额异常")).toBeTruthy();
    view.rerender(
      <AgentFindings agents={agents.slice(1)} findings={findings.slice(1)} now={121000} />,
    );
    expect(feed().getByText("缺少断言")).toBeTruthy();
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
  });
});
