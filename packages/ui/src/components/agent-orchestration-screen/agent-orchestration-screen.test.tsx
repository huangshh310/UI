import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentOrchestrationScreen,
  type AgentOrchestrationData,
  type AgentOrchestrationTrace,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_ORCHESTRATION_DATA: AgentOrchestrationData = {
  runId: "run-9421",
  title: "发布前质量门禁多智能体编排",
  subtitle: "主控规划 → 并行检索与测试验证 → 风险汇总",
  runState: "running",
  agents: [
    {
      id: "agent-root",
      name: "主控规划器",
      role: "编排主管",
      model: "nova-planner-2",
      status: "completed",
      currentTask: "已下发 2 项并行核验任务",
      subtasks: [
        { id: "st-1", title: "解析变更清单", status: "completed", durationMs: 140 },
        { id: "st-2", title: "拆分子智能体职责", status: "completed", durationMs: 210 },
      ],
      contextUsedTokens: 18400,
      contextLimitTokens: 64000,
      inputTokens: 12200,
      outputTokens: 6200,
      costUsd: 0.0184,
      latencyMs: 350,
    },
    {
      id: "agent-audit",
      parentId: "agent-root",
      name: "安全合规核查员",
      role: "静态审计",
      model: "atlas-reasoner",
      status: "running",
      currentTask: "正在扫描依赖许可证与协议校验",
      subtasks: [
        { id: "st-3", title: "核验外链白名单", status: "completed", durationMs: 280 },
        { id: "st-4", title: "扫描正则回溯风险", status: "running", durationMs: 410 },
      ],
      contextUsedTokens: 46800,
      contextLimitTokens: 64000,
      inputTokens: 35600,
      outputTokens: 11200,
      costUsd: 0.0412,
      latencyMs: 690,
    },
    {
      id: "agent-report",
      parentId: "agent-root",
      name: "发布摘要生成器",
      role: "结果汇合",
      model: "pulse-fast",
      status: "waiting",
      currentTask: "等待上游核查结论",
      subtasks: [{ id: "st-5", title: "生成发布放行简报", status: "waiting" }],
      contextUsedTokens: 4200,
      contextLimitTokens: 32000,
      inputTokens: 3100,
      outputTokens: 1100,
      costUsd: 0.0046,
      latencyMs: 120,
    },
  ],
  edges: [
    { id: "edge-1", sourceId: "agent-root", targetId: "agent-audit", label: "分发安全检查" },
    { id: "edge-2", sourceId: "agent-root", targetId: "agent-report", label: "等待汇总" },
  ],
  traces: [
    {
      id: "tr-1",
      agentId: "agent-root",
      agentName: "主控规划器",
      action: "plan.decompose",
      timestamp: "10:12:01",
      durationMs: 350,
      status: "completed",
      summary: "生成 2 个并行子任务分支",
    },
    {
      id: "tr-2",
      agentId: "agent-audit",
      agentName: "安全合规核查员",
      action: "audit.scan_regex",
      timestamp: "10:12:03",
      durationMs: 690,
      status: "running",
      summary: "扫描 14 个规则文件",
    },
  ],
};

describe("AgentOrchestrationScreen", () => {
  it("渲染树状画布连线并支持暂停恢复、切换智能体与选中调用轨迹", async () => {
    const user = userEvent.setup();
    const onToggleRun = vi.fn<(paused: boolean) => void>();
    const onSelectAgent = vi.fn<(agentId: string) => void>();
    const onSelectTrace = vi.fn<(trace: AgentOrchestrationTrace) => void>();

    render(
      <AgentOrchestrationScreen
        data={SAMPLE_ORCHESTRATION_DATA}
        onToggleRun={onToggleRun}
        onSelectAgent={onSelectAgent}
        onSelectTrace={onSelectTrace}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-orchestration-edges"] path').length).toBe(
      2,
    );
    expect(screen.getByText("解析变更清单")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "暂停编排" }));
    expect(onToggleRun).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "恢复运行" })).toBeTruthy();

    await user.click(screen.getAllByRole("button", { name: /安全合规核查员/ })[0]!);
    expect(onSelectAgent).toHaveBeenCalledWith("agent-audit");
    expect(screen.getByText("扫描正则回溯风险")).toBeTruthy();
    expect(screen.getByText("$0.0412")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /audit\.scan_regex/ }));
    expect(onSelectTrace).toHaveBeenCalledWith(expect.objectContaining({ id: "tr-2" }));
    expect(document.querySelector('[data-slot="agent-orchestration-selected-trace"]')).toBeTruthy();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentOrchestrationScreen
        data={SAMPLE_ORCHESTRATION_DATA}
        formatValue={(v: number) => `${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "orch", label: "编排追踪" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getAllByText("350 ms").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentOrchestrationScreen
        data={{
          jobTitle: "夜间知识库增量索引",
          workers: [{ key: "w1", title: "分片协调器", tier: "nova-planner-2" }],
        }}
        adapter={(raw: {
          jobTitle: string;
          workers: { key: string; title: string; tier: string }[];
        }): AgentOrchestrationData => ({
          title: raw.jobTitle,
          runState: "running",
          agents: raw.workers.map((worker) => ({
            id: worker.key,
            name: worker.title,
            role: "协调节点",
            model: worker.tier,
            status: "running",
            subtasks: [],
            contextUsedTokens: 2048,
            contextLimitTokens: 16384,
            inputTokens: 1500,
            outputTokens: 548,
            costUsd: 0.0021,
          })),
          traces: [],
        })}
        labels={{ pauseRun: "挂起任务" }}
      />,
    );

    expect(screen.getByText("夜间知识库增量索引")).toBeTruthy();
    expect(screen.getByRole("button", { name: "挂起任务" })).toBeTruthy();

    rerender(
      <AgentOrchestrationScreen
        data={SAMPLE_ORCHESTRATION_DATA}
        status="error"
        error="编排运行轨迹拉取超时"
        onRetry={onRetry}
        labels={{ retry: "重新连接轨迹流" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新连接轨迹流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
