import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { UserEvent } from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentInbox } from "../../index.js";
import type { AgentInboxTask } from "../../index.js";

afterEach(cleanup);

const TASKS: AgentInboxTask[] = [
  {
    id: "publish",
    title: "发布 Changelog v2",
    description: "草稿已通过事实核查，等待最终确认。",
    status: "needs-you",
    agent: "Writer",
    elapsed: "等待 6 分钟",
    model: "Opus 5.5",
    tools: 2,
    steps: [
      { label: "读取草稿", time: "4m ago" },
      { label: "核对 4 处引用", time: "2m ago" },
    ],
  },
  {
    id: "deploy",
    title: "部署搜索服务",
    description: "正在灰度 10% 流量。",
    status: "running",
    agent: "Deploy Agent",
    elapsed: "02:18",
    tools: 3,
  },
  {
    id: "refund",
    title: "退款流程已归档",
    status: "done",
    agent: "Support Agent",
    elapsed: "4 分钟前",
  },
];

const expandCard = async (user: UserEvent, title: string) => {
  // 展开按钮的可访问名称由卡片内容派生，标题位于名称开头
  await user.click(screen.getByRole("button", { name: new RegExp(`^${title}`) }));
};

describe("AgentInbox", () => {
  it("按三个阶段分栏并显示任务卡与计数", () => {
    render(<AgentInbox tasks={TASKS} />);

    const needs = screen.getByRole("region", { name: /^需要你/ });
    expect(within(needs).getByText("发布 Changelog v2")).toBeTruthy();
    expect(within(needs).getByText("1")).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: /^运行中/ })).getByText("部署搜索服务"),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: /^已完成/ })).getByText("退款流程已归档"),
    ).toBeTruthy();
    // 面包屑式标题
    expect(screen.getByText("Agents")).toBeTruthy();
    expect(screen.getByText("智能体收件箱")).toBeTruthy();
  });

  it("展开卡片显示模型、步骤时间与操作按钮", async () => {
    const user = userEvent.setup();
    render(<AgentInbox tasks={TASKS} />);

    await expandCard(user, "发布 Changelog v2");
    expect(screen.getByText("Opus 5.5")).toBeTruthy();
    expect(screen.getByText("核对 4 处引用")).toBeTruthy();
    expect(screen.getByText("4m ago")).toBeTruthy();
    expect(screen.getByRole("button", { name: /批准/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "拒绝" })).toBeTruthy();
  });

  it("批准后任务经确认态移入已完成并回调", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(id: string) => void>();

    render(<AgentInbox tasks={TASKS} onApprove={onApprove} />);
    await expandCard(user, "发布 Changelog v2");
    await user.click(screen.getByRole("button", { name: /批准/ }));

    expect(onApprove).toHaveBeenCalledWith("publish");
    await waitFor(() =>
      expect(
        within(screen.getByRole("region", { name: /^已完成/ })).getByText("发布 Changelog v2"),
      ).toBeTruthy(),
    );
    expect(
      within(screen.getByRole("region", { name: /^需要你/ })).queryByText("发布 Changelog v2"),
    ).toBeNull();
  });

  it("重试把任务移回运行中并回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<(id: string) => void>();
    const failed: AgentInboxTask = {
      id: "crm",
      title: "清洗 CRM 联系人",
      status: "needs-you",
      failed: true,
      tools: 6,
      steps: ["匹配重复联系人"],
    };

    render(<AgentInbox tasks={[failed]} onRetry={onRetry} />);
    expect(screen.getByText("失败")).toBeTruthy();

    await expandCard(user, "清洗 CRM 联系人");
    await user.click(screen.getByRole("button", { name: "重试" }));

    expect(onRetry).toHaveBeenCalledWith("crm");
    expect(
      within(screen.getByRole("region", { name: /^运行中/ })).getByText("清洗 CRM 联系人"),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: /^需要你/ })).queryByText("清洗 CRM 联系人"),
    ).toBeNull();
  });

  it("运行中任务按 startedAt 每秒递增实时时长", async () => {
    vi.useFakeTimers();
    const live: AgentInboxTask = {
      id: "live",
      title: "实时任务",
      status: "running",
      startedAt: Date.now(),
    };
    render(<AgentInbox tasks={[live]} />);

    expect(screen.getByText("0m 00s")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText("1m 01s")).toBeTruthy();
    vi.useRealTimers();
  });

  it("切换到列表视图并保留展开交互", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: "board" | "list") => void>();

    render(<AgentInbox tasks={TASKS} onViewChange={onViewChange} />);
    await user.click(screen.getByRole("button", { name: "列表" }));
    expect(onViewChange).toHaveBeenCalledWith("list");
    expect(screen.getByRole("button", { name: "列表" }).getAttribute("aria-pressed")).toBe("true");
    // 列表视图显示状态徽章
    expect(screen.getByText("需要你")).toBeTruthy();

    await expandCard(user, "发布 Changelog v2");
    expect(
      screen.getByRole("button", { name: /^发布 Changelog v2/ }).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("已完成卡片没有展开操作", () => {
    render(<AgentInbox tasks={TASKS} />);
    expect(screen.queryByRole("button", { name: /^退款流程已归档/ })).toBeNull();
  });
});
