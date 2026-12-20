import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentIssueStack, type AgentIssue, type AgentIssueStackData } from "../../index.js";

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

interface RawTicketResponse {
  tickets: {
    key: string;
    subject: string;
    severity: "urgent" | "high" | "medium" | "low";
    affected: number;
  }[];
}

afterEach(cleanup);

describe("AgentIssueStack", () => {
  it("向前翻页跨首尾，Home 和 End 只在活动问题改变时通知", async () => {
    const user = userEvent.setup();
    const changes: [AgentIssue, number][] = [];
    render(
      <AgentIssueStack
        data={issues}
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

  it("支持通过 adapter 转换外部工单数据并覆盖 formatValue 与 labels", () => {
    const raw: RawTicketResponse = {
      tickets: [
        { key: "t1", subject: "支付超时告警", severity: "high", affected: 3500 },
        { key: "t2", subject: "对账差异", severity: "low", affected: 12 },
      ],
    };
    const adapter = (source: RawTicketResponse): AgentIssueStackData =>
      source.tickets.map((ticket) => ({
        id: ticket.key,
        title: ticket.subject,
        priority: ticket.severity,
        users: ticket.affected,
      }));

    render(
      <AgentIssueStack
        data={raw}
        adapter={adapter}
        autoPlay={false}
        formatValue={(v) => `${v} 人`}
        labels={{ priorityHigh: "High", nextIssue: "Next" }}
      />,
    );
    const card = screen.getByRole("article", { name: /支付超时告警/ });
    expect(card.textContent).toContain("3500 人");
    expect(card.textContent).toContain("High");
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  });

  it("缺省数据时进入空态，加载态与错误态保持标题可见并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentIssueStack title="巡检问题" labels={{ empty: "当前没有待处理问题" }} />,
    );
    expect(screen.getByText("巡检问题")).toBeTruthy();
    expect(screen.getByText("当前没有待处理问题")).toBeTruthy();

    rerender(<AgentIssueStack title="巡检问题" status="loading" />);
    expect(screen.getByRole("region").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("巡检问题")).toBeTruthy();

    rerender(
      <AgentIssueStack title="巡检问题" status="error" error="问题流拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("问题流拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 activeId，仅触发回调而不自行切换", async () => {
    const user = userEvent.setup();
    const onActiveIdChange = vi.fn<(id: string) => void>();
    render(
      <AgentIssueStack
        data={issues}
        activeId="signin"
        autoPlay={false}
        onActiveIdChange={onActiveIdChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "下一个问题" }));
    expect(onActiveIdChange).toHaveBeenCalledWith("csv");
    expect(screen.getByRole("article", { name: /登录异常/ })).toBeTruthy();
  });

  it("循环模式仅向读屏工具公开当前问题，重新排序时保留当前记录", async () => {
    const user = userEvent.setup();
    const view = render(<AgentIssueStack data={issues} variant="cycle" autoPlay={false} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    const region = screen.getByRole("region");
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("导出报表");
    view.rerender(
      <AgentIssueStack data={[issues[1]!, issues[0]!]} variant="cycle" autoPlay={false} />,
    );
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("第 1");
    expect(within(region).getByRole("article").getAttribute("aria-label")).toContain("导出报表");
  });

  it("删除当前问题后回退到有效记录，空列表进入空态", async () => {
    const user = userEvent.setup();
    const view = render(<AgentIssueStack data={issues} autoPlay={false} />);
    await user.tab();
    await user.keyboard("{End}");
    view.rerender(<AgentIssueStack data={issues.slice(0, 1)} />);
    expect(screen.getByRole("article", { name: /登录异常/ })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    view.rerender(<AgentIssueStack data={[]} />);
    expect(screen.getByText("暂无问题记录")).toBeTruthy();
  });
});
