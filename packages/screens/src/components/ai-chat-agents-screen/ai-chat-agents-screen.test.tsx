import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiChatAgentsScreen,
  type AgentBlockerPrompt,
  type AgentRunRow,
  type AgentStatusFilter,
  type AgentTaskNode,
  type AiChatAgentsScreenData,
  type ResolveBlockerPayload,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_AGENTS_DATA: AiChatAgentsScreenData = {
  title: "跨模块迁移并行任务",
  subtitle: "多智能体并发执行架构拆分、单测补齐与安全审计",
  runId: "RUN-408",
  messages: [
    { id: "m1", role: "user", content: "并行拆分权限模块并完成安全回归测试。", timestamp: "09:40" },
    {
      id: "m2",
      role: "coordinator",
      content: "已派发 3 个并行智能体，其中 2 项任务等待人工确认。",
      timestamp: "09:41",
    },
  ],
  blockers: [
    {
      id: "blk-schema",
      agentId: "ag-schema",
      agentName: "数据迁移代理",
      nodeId: "n-migrate",
      nodeLabel: "重写旧令牌字段",
      question: "检测到 2 张历史表存在旧字段，是否保留双写兼容期？",
      options: ["保留 14 天双写", "直接切换新字段"],
      timestamp: "09:43",
    },
    {
      id: "blk-sec",
      agentId: "ag-sec",
      agentName: "安全审计代理",
      nodeId: "n-policy",
      nodeLabel: "放行外联白名单",
      question: "测试环境是否允许新增内部回调域名？",
      options: ["仅测试环境放行", "保持拒绝"],
      timestamp: "09:45",
    },
  ],
  agents: [
    {
      id: "ag-schema",
      name: "数据迁移代理",
      role: "存储与结构演进",
      status: "blocked",
      nodes: [
        { id: "n-scan", label: "扫描表结构", status: "done", duration: "12s" },
        {
          id: "n-migrate",
          label: "重写旧令牌字段",
          status: "blocked",
          blockerId: "blk-schema",
          summary: "等待双写策略确认",
        },
        { id: "n-verify", label: "校验迁移一致性", status: "pending" },
      ],
    },
    {
      id: "ag-sec",
      name: "安全审计代理",
      role: "权限与边界核查",
      status: "blocked",
      nodes: [
        { id: "n-audit", label: "扫描越权路径", status: "done", duration: "19s" },
        { id: "n-policy", label: "放行外联白名单", status: "blocked", blockerId: "blk-sec" },
      ],
    },
    {
      id: "ag-qa",
      name: "回归测试代理",
      role: "端到端验证",
      status: "running",
      nodes: [
        { id: "n-unit", label: "运行核心单测", status: "done", duration: "24s" },
        { id: "n-e2e", label: "执行回归套件", status: "running", duration: "41s" },
      ],
    },
  ],
};

describe("AiChatAgentsScreen", () => {
  it("点击右侧阻塞点阵定位左侧提问，回复后更新节点状态并触发 onResolveBlocker", async () => {
    const user = userEvent.setup();
    const onSelectBlocker = vi.fn<(blocker: AgentBlockerPrompt) => void>();
    const onSelectNode = vi.fn<(agent: AgentRunRow, node: AgentTaskNode) => void>();
    const onResolveBlocker = vi.fn<(payload: ResolveBlockerPayload) => void>();
    const onStatusFilterChange = vi.fn<(filter: AgentStatusFilter) => void>();

    const { container } = render(
      <AiChatAgentsScreen
        data={SAMPLE_AGENTS_DATA}
        onSelectBlocker={onSelectBlocker}
        onSelectNode={onSelectNode}
        onResolveBlocker={onResolveBlocker}
        onStatusFilterChange={onStatusFilterChange}
      />,
    );

    const secBlockedDot = screen.getByRole("button", {
      name: "安全审计代理 · 放行外联白名单 (阻塞等待)",
    });
    await user.click(secBlockedDot);
    expect(onSelectNode).toHaveBeenCalledTimes(1);
    expect(onSelectBlocker).toHaveBeenCalledWith(expect.objectContaining({ id: "blk-sec" }));

    const activeCard = container.querySelector('[data-blocker-id="blk-sec"]');
    expect(activeCard?.getAttribute("data-active-blocker")).toBe("true");

    const input = screen.getByRole("textbox", { name: "回复阻塞提问或发送协调指令" });
    await user.type(input, "仅测试环境放行并记录审计日志");
    await user.click(screen.getByRole("button", { name: "回复解锁" }));

    expect(onResolveBlocker).toHaveBeenCalledWith({
      blockerId: "blk-sec",
      agentId: "ag-sec",
      nodeId: "n-policy",
      reply: "仅测试环境放行并记录审计日志",
    });

    expect(
      screen.getByRole("button", { name: "安全审计代理 · 放行外联白名单 (已完成)" }),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "保留 14 天双写" }));
    expect(onResolveBlocker).toHaveBeenCalledWith({
      blockerId: "blk-schema",
      agentId: "ag-schema",
      nodeId: "n-migrate",
      reply: "保留 14 天双写",
    });

    await user.click(screen.getByRole("button", { name: "运行中" }));
    expect(onStatusFilterChange).toHaveBeenCalledWith("running");
  });

  it("支持 adapter、数据状态、自定义 labels 与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { container, rerender } = render(
      <AiChatAgentsScreen
        shell="inset"
        shellData={{ workspace: { name: "自动化编排台" } }}
        data={{ jobTitle: "适配编排批次", worker: "构建代理" }}
        adapter={(raw: { jobTitle: string; worker: string }) => ({
          title: raw.jobTitle,
          messages: [{ id: "m1", role: "coordinator", content: "已启动构建流水线。" }],
          blockers: [],
          agents: [
            {
              id: "w1",
              name: raw.worker,
              role: "打包发布",
              status: "done",
              nodes: [{ id: "n1", label: "产出产物", status: "done" }],
            },
          ],
        })}
        labels={{ chatPaneHeading: "实时调度通道" }}
      />,
    );

    expect(container.querySelector('[data-slot="app-shell"][data-frame="inset"]')).toBeTruthy();
    expect(screen.getAllByText("自动化编排台").length).toBeGreaterThan(0);
    expect(screen.getByText("适配编排批次")).toBeTruthy();
    expect(screen.getByText("实时调度通道")).toBeTruthy();

    rerender(<AiChatAgentsScreen status="loading" />);
    expect(
      container.querySelector('[data-slot="ai-chat-agents-screen"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AiChatAgentsScreen status="empty" labels={{ empty: "暂无运行任务" }} />);
    expect(screen.getByText("暂无运行任务")).toBeTruthy();

    rerender(
      <AiChatAgentsScreen
        status="error"
        error="编排调度中心连接断开"
        onRetry={onRetry}
        labels={{ retry: "重新连接调度器" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新连接调度器" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
