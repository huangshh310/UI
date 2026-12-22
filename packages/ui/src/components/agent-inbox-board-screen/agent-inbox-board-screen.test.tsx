import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentInboxBoardScreen,
  type AgentInboxBoardData,
  type AgentInboxBoardTask,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_INBOX_DATA: AgentInboxBoardData = {
  title: "后台智能体任务收件箱",
  subtitle: "按处理阶段追踪异步任务并审阅产出物与风险日志",
  tasks: [
    {
      id: "task-1",
      code: "AGT-301",
      title: "合并认证模块依赖升级补丁",
      column: "needs_you",
      agentId: "ag-release",
      agentName: "发布巡检智能体",
      model: "nova-planner-2",
      riskLevel: "high",
      updatedAt: "2 分钟前",
      durationMs: 4200,
      summary: "已完成 lockfile 校验与 18 项鉴权回归测试，等待人工批准合入主分支。",
      risks: ["涉及核心 OAuth 回调校验逻辑变更", "需确认预发环境回调白名单已同步"],
      logs: [
        { id: "l1", timestamp: "10:15:02", level: "info", message: "完成依赖安全通告扫描" },
        {
          id: "l2",
          timestamp: "10:15:09",
          level: "warn",
          message: "命中高风险权限变更规则，挂起待审",
        },
      ],
      artifact: {
        name: "pr-301-auth-upgrade.diff",
        kind: "代码补丁",
        sizeLabel: "24 KB",
        href: "https://example.invalid/artifacts/pr-301",
      },
      tags: ["鉴权", "升级"],
    },
    {
      id: "task-2",
      code: "AGT-302",
      title: "回放订单链路压测指标",
      column: "running",
      agentId: "ag-perf",
      agentName: "性能诊断智能体",
      model: "atlas-reasoner",
      riskLevel: "medium",
      updatedAt: "运行中",
      durationMs: 1850,
      progressPercent: 64,
      summary: "正在聚合过去 30 分钟核心支付链路 P99 延迟与慢查询分布。",
      risks: [],
      logs: [{ id: "l3", timestamp: "10:16:01", level: "info", message: "采集 12 个分片指标完成" }],
      tags: ["压测"],
    },
    {
      id: "task-3",
      code: "AGT-303",
      title: "生成周度变更发布说明",
      column: "done",
      agentId: "ag-docs",
      agentName: "文档编撰智能体",
      model: "pulse-fast",
      riskLevel: "low",
      updatedAt: "18 分钟前",
      durationMs: 920,
      summary: "已汇总本周 11 项功能更新与 4 项缺陷修复并生成双语发布纪要。",
      risks: [],
      logs: [{ id: "l4", timestamp: "09:58:10", level: "info", message: "产出 Markdown 发布简报" }],
      artifact: { name: "release-notes-w42.md", kind: "发布文档", sizeLabel: "8.2 KB" },
      tags: ["文档"],
    },
  ],
};

describe("AgentInboxBoardScreen", () => {
  it("渲染固定三列看板，支持搜索、智能体筛选及详情抽屉操作", async () => {
    const user = userEvent.setup();
    const onApproveTask = vi.fn<(task: AgentInboxBoardTask) => void>();
    const onRetryTask = vi.fn<(task: AgentInboxBoardTask) => void>();
    const onOpenTask = vi.fn<(task: AgentInboxBoardTask) => void>();

    render(
      <AgentInboxBoardScreen
        data={SAMPLE_INBOX_DATA}
        onApproveTask={onApproveTask}
        onRetryTask={onRetryTask}
        onOpenTask={onOpenTask}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-inbox-column"]').length).toBe(3);
    expect(document.querySelector('[data-slot="agent-inbox-drawer"]')).toBeNull();

    await user.click(screen.getByRole("button", { name: "性能诊断智能体" }));
    expect(screen.queryByText("合并认证模块依赖升级补丁")).toBeNull();
    expect(screen.getByText("回放订单链路压测指标")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    await user.type(screen.getByRole("searchbox", { name: "搜索智能体任务" }), "鉴权");
    expect(screen.getByText("合并认证模块依赖升级补丁")).toBeTruthy();
    expect(screen.queryByText("生成周度变更发布说明")).toBeNull();

    await user.click(screen.getByRole("button", { name: /合并认证模块依赖升级补丁/ }));
    expect(document.querySelector('[data-slot="agent-inbox-drawer"]')).toBeTruthy();
    expect(screen.getByText("涉及核心 OAuth 回调校验逻辑变更")).toBeTruthy();
    expect(screen.getByText("命中高风险权限变更规则，挂起待审")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "打开产物" }));
    expect(onOpenTask).toHaveBeenCalledWith(expect.objectContaining({ id: "task-1" }));

    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetryTask).toHaveBeenCalledWith(expect.objectContaining({ id: "task-1" }));

    await user.click(screen.getByRole("button", { name: "批准" }));
    expect(onApproveTask).toHaveBeenCalledWith(expect.objectContaining({ id: "task-1" }));
    expect(screen.getByRole("button", { name: "已批准" })).toBeTruthy();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentInboxBoardScreen
        data={SAMPLE_INBOX_DATA}
        formatValue={(v: number) => `#${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "inbox", label: "任务看板" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getAllByText("#4200 ms").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentInboxBoardScreen
        data={{
          boardName: "夜间巡检任务列",
          jobs: [{ key: "j-1", subject: "清理过期快照", owner: "巡检员", stage: "needs_you" }],
        }}
        adapter={(raw: {
          boardName: string;
          jobs: { key: string; subject: string; owner: string; stage: "needs_you" }[];
        }): AgentInboxBoardData => ({
          title: raw.boardName,
          tasks: raw.jobs.map((job) => ({
            id: job.key,
            title: job.subject,
            column: job.stage,
            agentId: "owner-1",
            agentName: job.owner,
            riskLevel: "low",
            updatedAt: "刚刚",
            summary: "待确认执行清理窗口",
            risks: [],
            logs: [],
          })),
        })}
        labels={{ columnNeedsYou: "待人工签批" }}
      />,
    );

    expect(screen.getByText("夜间巡检任务列")).toBeTruthy();
    expect(screen.getByText("待人工签批")).toBeTruthy();

    rerender(
      <AgentInboxBoardScreen
        data={SAMPLE_INBOX_DATA}
        status="error"
        error="智能体任务队列同步失败"
        onRetry={onRetry}
        labels={{ retry: "重新同步队列" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新同步队列" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
