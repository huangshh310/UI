import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentActivityScreen,
  type AgentActivityScreenEntry,
  type AgentActivityScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_ACTIVITY_DATA: AgentActivityScreenData = {
  title: "智能体行为审计流",
  workspaceName: "ops-audit",
  entries: [
    {
      id: "act-1",
      dateGroup: "今天 · 2026-04-21",
      dateOrder: 0,
      timeLabel: "14:32",
      summary: "在工单系统中更新了客户 SLA 等级",
      detail: "将华东大客户工单 #TK-4821 的响应级别由 P2 调整为 P1。",
      appId: "ticket-hub",
      appName: "工单中心",
      appMonogram: "工",
      targetLabel: "#TK-4821",
      approvalMode: "approved",
      approverName: "林澈",
      agentName: "客服值守智能体",
      canUndo: true,
      undoWindowLabel: "12 分钟内可撤销",
    },
    {
      id: "act-2",
      dateGroup: "今天 · 2026-04-21",
      dateOrder: 0,
      timeLabel: "11:05",
      summary: "在监控平台静默了非核心测试集群告警",
      appId: "alert-center",
      appName: "监控告警",
      appMonogram: "监",
      targetLabel: "SIL-109",
      approvalMode: "policy",
      approverName: "策略 · 演练窗口自动放行",
      agentName: "巡检智能体",
      canUndo: false,
    },
    {
      id: "act-3",
      dateGroup: "昨天 · 2026-04-20",
      dateOrder: 1,
      timeLabel: "18:40",
      summary: "在文档空间归档了第一季度周报草稿",
      appId: "docs-space",
      appName: "文档空间",
      appMonogram: "文",
      approvalMode: "auto",
      approverName: "自动授权",
      canUndo: false,
      undone: true,
      undoneAt: "昨天 18:46 撤销",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "activity", label: "行为审计" }],
};

describe("AgentActivityScreen", () => {
  it("支持按应用、授权方式与关键词筛选，并撤销可回滚条目", async () => {
    const user = userEvent.setup();
    const onUndoActivity = vi.fn<(entry: AgentActivityScreenEntry) => void>();

    render(<AgentActivityScreen data={SAMPLE_ACTIVITY_DATA} onUndoActivity={onUndoActivity} />);

    expect(screen.getByText("今天 · 2026-04-21")).toBeTruthy();
    expect(screen.getByText("昨天 · 2026-04-20")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: "撤销操作：在工单系统中更新了客户 SLA 等级" }),
    );
    expect(onUndoActivity).toHaveBeenCalledWith(expect.objectContaining({ id: "act-1" }));
    expect(screen.getByText("刚刚撤销")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "策略放行" }));
    expect(screen.getByText("在监控平台静默了非核心测试集群告警")).toBeTruthy();
    expect(screen.queryByText("在工单系统中更新了客户 SLA 等级")).toBeNull();

    await user.click(screen.getByRole("button", { name: "全部授权" }));
    await user.click(screen.getByRole("button", { name: /文档空间/ }));
    expect(screen.getByText("在文档空间归档了第一季度周报草稿")).toBeTruthy();
    expect(screen.queryByText("在监控平台静默了非核心测试集群告警")).toBeNull();

    await user.click(screen.getByRole("button", { name: /全部应用/ }));
    await user.type(screen.getByLabelText("搜索行为记录"), "SLA");
    expect(screen.getByText("在工单系统中更新了客户 SLA 等级")).toBeTruthy();
    expect(screen.queryByText("在文档空间归档了第一季度周报草稿")).toBeNull();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentActivityScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义行为审计台",
          logs: [
            {
              key: "log-1",
              day: "今日",
              clock: "09:15",
              sentence: "在客户系统中补充了续约跟进备注",
              system: "客户中心",
              reviewer: "周砚",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          logs: {
            key: string;
            day: string;
            clock: string;
            sentence: string;
            system: string;
            reviewer: string;
          }[];
        }) => ({
          title: raw.heading,
          entries: raw.logs.map((item) => ({
            id: item.key,
            dateGroup: item.day,
            timeLabel: item.clock,
            summary: item.sentence,
            appId: "crm",
            appName: item.system,
            approvalMode: "approved",
            approverName: item.reviewer,
            canUndo: true,
          })),
        })}
        labels={{ undoAction: "立即回滚" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义行为审计台")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "撤销操作：在客户系统中补充了续约跟进备注" }),
    ).toBeTruthy();
    expect(screen.getByText("立即回滚")).toBeTruthy();

    rerender(<AgentActivityScreen status="loading" labels={{ loading: "正在读取审计流水" }} />);
    expect(screen.getByText("正在读取审计流水")).toBeTruthy();

    rerender(<AgentActivityScreen status="empty" labels={{ empty: "暂无审计行为记录" }} />);
    expect(screen.getByText("暂无审计行为记录")).toBeTruthy();

    rerender(
      <AgentActivityScreen
        status="error"
        error="审计归档库暂不可达"
        onRetry={onRetry}
        labels={{ retry: "重试加载审计流" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试加载审计流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
