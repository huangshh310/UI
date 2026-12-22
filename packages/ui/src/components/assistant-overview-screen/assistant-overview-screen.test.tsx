import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AssistantOverviewScreen,
  type AppShellData,
  type AssistantOverviewChatItem,
  type AssistantOverviewDayActivity,
  type AssistantOverviewFileItem,
  type AssistantOverviewScreenData,
} from "../../index.js";

afterEach(cleanup);

const OVERVIEW_SAMPLE: AssistantOverviewScreenData = {
  title: "助手工作台总览",
  periodLabel: "近 7 天",
  quickModes: [
    { id: "chat", label: "对话" },
    { id: "research", label: "研究" },
  ],
  dailyActivity: [
    { date: "2026-12-16", label: "12/16", count: 14, tokens: 32000 },
    { date: "2026-12-17", label: "12/17", count: 28, tokens: 64000 },
  ],
  quota: {
    used: 820000,
    limit: 1000000,
    unit: "Tokens",
    resetText: "次月 1 日重置",
    breakdown: [{ id: "chat", label: "对话消耗", used: 500000, limit: 700000 }],
  },
  recentChats: [
    {
      id: "chat-1",
      title: "季度留存复盘",
      project: "增长分析",
      messageCount: 12,
      updatedAt: "10 分钟前",
    },
  ],
  generatedFiles: [
    {
      id: "file-1",
      name: "q4-budget.xlsx",
      kind: "sheet",
      size: "84 KB",
      createdAt: "今天 09:30",
    },
  ],
  monthlyComparisons: [{ id: "cmp-1", label: "对话次数", current: 186, previous: 140, unit: "次" }],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "overview", label: "总览" }],
};

describe("AssistantOverviewScreen", () => {
  it("渲染总览工作台并响应快速提问、日期选择、对话/文件打开与配额管理", async () => {
    const user = userEvent.setup();
    const onQuickPrompt = vi.fn<(prompt: string, modeId?: string) => void>();
    const onSelectDay = vi.fn<(day: AssistantOverviewDayActivity) => void>();
    const onOpenChat = vi.fn<(chat: AssistantOverviewChatItem) => void>();
    const onOpenFile = vi.fn<(file: AssistantOverviewFileItem) => void>();
    const onManageQuota = vi.fn<() => void>();

    render(
      <AssistantOverviewScreen
        data={OVERVIEW_SAMPLE}
        onQuickPrompt={onQuickPrompt}
        onSelectDay={onSelectDay}
        onOpenChat={onOpenChat}
        onOpenFile={onOpenFile}
        onManageQuota={onManageQuota}
      />,
    );

    expect(screen.getByRole("progressbar", { name: "额度与 Token 使用率" })).toBeTruthy();
    expect(screen.getByText("+33%")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "研究" }));
    await user.type(screen.getByRole("textbox", { name: "快速发起提示词" }), "统计本周新增文档");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onQuickPrompt).toHaveBeenCalledWith("统计本周新增文档", "research");

    await user.click(screen.getByRole("button", { name: /12\/16/ }));
    expect(onSelectDay).toHaveBeenCalledWith(OVERVIEW_SAMPLE.dailyActivity?.[0]);

    await user.click(screen.getByRole("button", { name: /季度留存复盘/ }));
    expect(onOpenChat).toHaveBeenCalledWith(OVERVIEW_SAMPLE.recentChats?.[0]);

    await user.click(screen.getByRole("button", { name: /q4-budget\.xlsx/ }));
    expect(onOpenFile).toHaveBeenCalledWith(OVERVIEW_SAMPLE.generatedFiles?.[0]);

    await user.click(screen.getByRole("button", { name: "管理配额" }));
    expect(onManageQuota).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter、loading/empty/error 状态切换、labels 覆盖与 inset 外壳", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AssistantOverviewScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{ used: 120, cap: 200 }}
        adapter={(raw: { used: number; cap: number }) => ({
          title: "已适配总览",
          quota: { used: raw.used, limit: raw.cap },
        })}
      />,
    );

    expect(screen.getByText("已适配总览")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<AssistantOverviewScreen status="loading" labels={{ loading: "同步指标中" }} />);
    expect(screen.getByText("同步指标中")).toBeTruthy();

    rerender(<AssistantOverviewScreen status="empty" labels={{ empty: "暂无活跃记录" }} />);
    expect(screen.getByText("暂无活跃记录")).toBeTruthy();

    rerender(
      <AssistantOverviewScreen
        status="error"
        error="用量接口暂不可用"
        onRetry={onRetry}
        labels={{ retry: "再次同步" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "再次同步" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
