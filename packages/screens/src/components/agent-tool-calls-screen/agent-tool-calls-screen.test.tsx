import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentToolCallsScreen,
  type AgentToolCallLog,
  type AgentToolCallsData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_TOOL_CALLS_DATA: AgentToolCallsData = {
  title: "SRE 值班智能体工具工作台",
  subtitle: "监控中心智能体挂接工具状态与实时调用明细",
  agent: {
    id: "ag-sre",
    name: "SRE 值班诊断智能体",
    role: "工具调用中枢",
    model: "atlas-reasoner",
    description: "已授权 3 项只读观测与排障工具",
  },
  tools: [
    {
      id: "tool-sql",
      name: "SQL 诊断查询器",
      category: "数据库",
      status: "calling",
      callsCount: 14,
      avgLatencyMs: 185,
    },
    {
      id: "tool-logs",
      name: "日志检索引擎",
      category: "观测平台",
      status: "connected",
      callsCount: 28,
      avgLatencyMs: 112,
    },
    {
      id: "tool-ticket",
      name: "工单派发连接器",
      category: "协作通知",
      status: "failed",
      callsCount: 6,
      avgLatencyMs: 640,
      errorMessage: "鉴权令牌已过期（401）",
    },
  ],
  calls: [
    {
      id: "call-1",
      toolId: "tool-sql",
      toolName: "SQL 诊断查询器",
      method: "query.slow_locks",
      timestamp: "16:04:12",
      durationMs: 210,
      status: "running",
      input: { cluster: "orders-primary", thresholdMs: 500 },
      output: { status: "streaming", rowsScanned: 14200 },
    },
    {
      id: "call-2",
      toolId: "tool-ticket",
      toolName: "工单派发连接器",
      method: "incident.create",
      timestamp: "16:03:49",
      durationMs: 640,
      status: "failed",
      input: { severity: "P1", service: "checkout-api" },
      output: { code: 401, message: "token_expired" },
      errorDetail: "服务凭证于 16:00 过期，请轮换密钥后重试。",
    },
  ],
};

describe("AgentToolCallsScreen", () => {
  it("渲染组织架构树并支持暂停/恢复工具、故障一键排查修复与展开调用入参出参", async () => {
    const user = userEvent.setup();
    const onToggleTool = vi.fn<(toolId: string, enabled: boolean) => void>();
    const onResolveFailure = vi.fn<(toolId: string) => void>();
    const onSelectCall = vi.fn<(call: AgentToolCallLog) => void>();

    render(
      <AgentToolCallsScreen
        data={SAMPLE_TOOL_CALLS_DATA}
        onToggleTool={onToggleTool}
        onResolveFailure={onResolveFailure}
        onSelectCall={onSelectCall}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-tool-org-edges"] path').length).toBe(3);
    expect(screen.getByText("鉴权令牌已过期（401）")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "一键排查修复" }));
    expect(onResolveFailure).toHaveBeenCalledWith("tool-ticket");
    expect(screen.queryByText("鉴权令牌已过期（401）")).toBeNull();

    const pauseButtons = screen.getAllByRole("button", { name: "暂停" });
    await user.click(pauseButtons[0]!);
    expect(onToggleTool).toHaveBeenCalledWith("tool-sql", false);
    expect(screen.getByRole("button", { name: "恢复连接" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /query\.slow_locks/ }));
    expect(onSelectCall).toHaveBeenCalledWith(expect.objectContaining({ id: "call-1" }));
    expect(screen.getByText(/orders-primary/)).toBeTruthy();
    expect(screen.getByText(/rowsScanned/)).toBeTruthy();
  });

  it("支持 shell='inset' 外壳与按工具节点筛选调用日志", async () => {
    const user = userEvent.setup();

    render(
      <AgentToolCallsScreen
        data={SAMPLE_TOOL_CALLS_DATA}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "tools", label: "工具调用" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    await user.click(screen.getByRole("button", { name: "按 SQL 诊断查询器 筛选调用日志" }));
    expect(document.querySelectorAll('[data-slot="agent-tool-call-row"]').length).toBe(1);

    await user.click(screen.getByRole("button", { name: /显示全部工具/ }));
    expect(document.querySelectorAll('[data-slot="agent-tool-call-row"]').length).toBe(2);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentToolCallsScreen
        data={{
          board: "财务对账工具网关",
          bot: "财务合规智能体",
          plugins: [{ id: "p1", title: "汇率查询接口", ok: false }],
        }}
        adapter={(raw: {
          board: string;
          bot: string;
          plugins: { id: string; title: string; ok: boolean }[];
        }): AgentToolCallsData => ({
          title: raw.board,
          agent: { id: "bot-1", name: raw.bot, role: "执行智能体", model: "nova-planner-2" },
          tools: raw.plugins.map((plugin) => ({
            id: plugin.id,
            name: plugin.title,
            category: "外部接口",
            status: plugin.ok ? "connected" : "failed",
            callsCount: 3,
          })),
          calls: [],
        })}
        labels={{ resolveFailureAction: "自动修复连接" }}
      />,
    );

    expect(screen.getByText("财务对账工具网关")).toBeTruthy();
    expect(screen.getByRole("button", { name: "自动修复连接" })).toBeTruthy();

    rerender(
      <AgentToolCallsScreen
        data={SAMPLE_TOOL_CALLS_DATA}
        status="error"
        error="工具网关状态拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重试拉取" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
