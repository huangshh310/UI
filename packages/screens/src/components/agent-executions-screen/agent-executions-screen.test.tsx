import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentExecutionsScreen,
  type AgentExecutionRun,
  type AgentExecutionsScreenData,
  type AgentExecutionStatusFilter,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_EXECUTIONS_DATA: AgentExecutionsScreenData = {
  title: "智能体瀑布流运行台",
  subtitle: "同一时间轴观测全部运行耗时、子阶段与待审批卡点",
  timeWindowLabel: "14:00 - 14:05",
  totalTimelineMs: 30000,
  runs: [
    {
      id: "run-101",
      title: "生产网关灰度权重变更",
      agentName: "发布护航智能体",
      agentRole: "变更控制",
      workflowName: "v2.18 发版",
      status: "awaiting_approval",
      startedAtLabel: "14:00:02",
      startOffsetMs: 2000,
      durationMs: 14000,
      tokensUsed: 12480,
      costUsd: 0.0421,
      contextSummary: "已完成 5% 灰度健康度基线核验，等待放量审批。",
      inputSnapshot: '{ "targetWeight": 25, "region": "cn-east" }',
      pendingApproval: {
        id: "apr-1",
        title: "将 canary 权重提升至 25%",
        summary: "调整订单网关流量配比，错误率超阈值自动回滚。",
        riskLevel: "high",
        commandPreview: "gateway.setWeight({ stable: 75, canary: 25 })",
      },
      stages: [
        {
          id: "st-1",
          label: "采集指标基线",
          kind: "tool",
          offsetMs: 0,
          durationMs: 4200,
          status: "succeeded",
        },
        {
          id: "st-2",
          label: "等待人工审批",
          kind: "approval",
          offsetMs: 4200,
          durationMs: 9800,
          status: "awaiting_approval",
        },
      ],
    },
    {
      id: "run-102",
      title: "跨区备用镜像预热校验",
      agentName: "回归质检智能体",
      agentRole: "灾备验证",
      workflowName: "容灾演练",
      status: "failed",
      startedAtLabel: "14:00:10",
      startOffsetMs: 10000,
      durationMs: 11500,
      tokensUsed: 6320,
      costUsd: 0.0195,
      errorMessage: "备用区仓库同步超时（504 Gateway Timeout）",
      stages: [
        {
          id: "st-3",
          label: "拉取校验镜像",
          kind: "tool",
          offsetMs: 0,
          durationMs: 11500,
          status: "failed",
        },
      ],
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "executions", label: "运行瀑布流" }],
};

describe("AgentExecutionsScreen", () => {
  it("支持状态筛选、关键词搜索、点击运行条查看上下文并执行批准、重试与追踪关注", async () => {
    const user = userEvent.setup();
    const onStatusFilterChange = vi.fn<(status: AgentExecutionStatusFilter) => void>();
    const onSearchChange = vi.fn<(query: string) => void>();
    const onSelectRun = vi.fn<(run: AgentExecutionRun) => void>();
    const onApproveRun = vi.fn<(run: AgentExecutionRun) => void>();
    const onRetryRun = vi.fn<(run: AgentExecutionRun) => void>();
    const onFollowRun = vi.fn<(run: AgentExecutionRun, following: boolean) => void>();

    render(
      <AgentExecutionsScreen
        data={SAMPLE_EXECUTIONS_DATA}
        onStatusFilterChange={onStatusFilterChange}
        onSearchChange={onSearchChange}
        onSelectRun={onSelectRun}
        onApproveRun={onApproveRun}
        onRetryRun={onRetryRun}
        onFollowRun={onFollowRun}
      />,
    );

    expect(screen.getByText("将 canary 权重提升至 25%")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "批准" }));
    expect(onApproveRun).toHaveBeenCalledWith(expect.objectContaining({ id: "run-101" }));
    expect(screen.getAllByText("已批准").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "追踪关注" }));
    expect(onFollowRun).toHaveBeenCalledWith(expect.objectContaining({ id: "run-101" }), true);
    expect(screen.getByRole("button", { name: "取消关注" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /失败/ }));
    expect(onStatusFilterChange).toHaveBeenCalledWith("failed");
    expect(screen.queryByRole("button", { name: /生产网关灰度权重变更/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: /跨区备用镜像预热校验/ }));
    expect(onSelectRun).toHaveBeenCalledWith(expect.objectContaining({ id: "run-102" }));
    expect(screen.getByText(/504 Gateway Timeout/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetryRun).toHaveBeenCalledWith(expect.objectContaining({ id: "run-102" }));

    await user.click(screen.getByRole("button", { name: /全部/ }));
    await user.type(screen.getByLabelText("搜索智能体运行记录"), "网关");
    expect(onSearchChange).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /生产网关灰度权重变更/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /跨区备用镜像预热校验/ })).toBeNull();
  });

  it("支持 adapter、数据状态切换、自定义 labels 与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentExecutionsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "安全巡检运行时间轴",
          entries: [
            {
              runKey: "sec-1",
              label: "权限基线核查",
              worker: "安全巡检智能体",
              started: "09:10:00",
              offset: 0,
              elapsed: 4800,
              state: "succeeded" as const,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          entries: {
            runKey: string;
            label: string;
            worker: string;
            started: string;
            offset: number;
            elapsed: number;
            state: "succeeded";
          }[];
        }) => ({
          title: raw.heading,
          runs: raw.entries.map((entry) => ({
            id: entry.runKey,
            title: entry.label,
            agentName: entry.worker,
            status: entry.state,
            startedAtLabel: entry.started,
            startOffsetMs: entry.offset,
            durationMs: entry.elapsed,
            stages: [],
          })),
        })}
        labels={{ followRunAction: "订阅通知" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("安全巡检运行时间轴")).toBeTruthy();
    expect(screen.getByRole("button", { name: "订阅通知" })).toBeTruthy();

    rerender(<AgentExecutionsScreen status="loading" labels={{ loading: "正在加载运行瀑布流" }} />);
    expect(screen.getByText("正在加载运行瀑布流")).toBeTruthy();

    rerender(<AgentExecutionsScreen status="empty" labels={{ empty: "暂无智能体运行记录" }} />);
    expect(screen.getByText("暂无智能体运行记录")).toBeTruthy();

    rerender(
      <AgentExecutionsScreen
        status="error"
        error="运行观测服务暂不可用"
        onRetry={onRetry}
        labels={{ retry: "刷新运行列表" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "刷新运行列表" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
