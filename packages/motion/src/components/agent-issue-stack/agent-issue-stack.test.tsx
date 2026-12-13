import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, it, expect } from "vitest";
import { AgentIssueStack, type AgentIssue } from "../../index.js";
const issues: AgentIssue[] = [
  {
    id: "signin",
    title: "登录异常",
    priority: "urgent",
    users: 12400,
    owner: { id: "a", name: "排查助手", working: true },
  },
  {
    id: "csv",
    title: "导出报表",
    ref: { kind: "branch", label: "feat/export" },
    diff: { add: 214, del: 12 },
  },
  { id: "docs", title: "修正文档" },
];
afterEach(cleanup);
describe("AgentIssueStack", () => {
  it("向前翻页跨首尾，Home 和 End 只在活动问题改变时通知", async () => {
    const user = userEvent.setup();
    const changes: [AgentIssue, number][] = [];
    render(
      <AgentIssueStack
        issues={issues}
        autoPlay={false}
        onChange={(issue, i) => changes.push([issue, i])}
      />,
    );
    const card = screen.getByRole("article", { name: /登录异常/ });
    expect(card.textContent).toContain("12.4K");
    expect(card.textContent).toContain("紧急");
    await user.click(screen.getByRole("button", { name: "上一个问题" }));
    await user.keyboard("{End}{ArrowRight}{ArrowRight}");
    const next = screen.getByRole("article", { name: /导出报表/ });
    expect(next.textContent).toContain("feat/export");
    expect(next.textContent).toContain("+214");
    await user.keyboard("{Home}{End}");
    expect(changes).toEqual([2, 0, 1, 0, 2].map((i) => [issues[i], i]));
  });
  it("循环模式仅向读屏工具公开当前问题，重新排序时保留当前记录", async () => {
    const user = userEvent.setup();
    const view = render(<AgentIssueStack issues={issues} variant="cycle" autoPlay={false} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    const region = screen.getByRole("region");
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("导出报表");
    view.rerender(
      <AgentIssueStack issues={[issues[1]!, issues[0]!]} variant="cycle" autoPlay={false} />,
    );
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("第 1");
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("导出报表");
  });
  it("删除当前问题后回退到有效记录，空列表不显示导航", async () => {
    const user = userEvent.setup();
    const view = render(<AgentIssueStack issues={issues} autoPlay={false} />);
    await user.tab();
    await user.keyboard("{End}");
    view.rerender(<AgentIssueStack issues={issues.slice(0, 1)} />);
    expect(screen.getByRole("article", { name: /登录异常/ })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    view.rerender(<AgentIssueStack issues={[]} />);
    expect(screen.queryByRole("region")).toBeNull();
  });
});
