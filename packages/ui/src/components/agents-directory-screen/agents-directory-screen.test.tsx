import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentsDirectoryScreen,
  type AgentDirectoryCreatePayload,
  type AgentsDirectoryData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_DIRECTORY_DATA: AgentsDirectoryData = {
  title: "智能体团队目录",
  subtitle: "管理全部协作智能体、核对运行配置并快速创建新成员",
  teamName: "核心运维平台组",
  availableModels: ["Atlas-Reasoning-3", "Pulse-Fast-2"],
  availableTools: ["kb.search", "ticket.read", "metrics.query"],
  agents: [
    {
      id: "ag-triage",
      name: "工单分诊智能体",
      role: "告警归类与优先级评估",
      description: "自动汇总工单上下文并按 SLA 等级派发至对应值班通道。",
      status: "active",
      model: "Atlas-Reasoning-3",
      successRate: 98.4,
      totalRuns: 1420,
      lastActiveAt: "2 分钟前",
      config: {
        temperature: 0.2,
        maxTokens: 16384,
        timeoutSec: 45,
        tools: ["kb.search", "ticket.read"],
        systemPromptExcerpt: "按故障影响面与服务等级输出结构化分诊结论。",
      },
      recentRuns: [
        {
          id: "run-91",
          taskTitle: "支付回调延迟工单归类",
          status: "completed",
          durationLabel: "1.8s",
          timestamp: "14:21",
        },
      ],
    },
    {
      id: "ag-audit",
      name: "合规稽核智能体",
      role: "外发载荷安全核验",
      description: "扫描出站报表与接口请求中的敏感字段并生成审计摘要。",
      status: "idle",
      model: "Pulse-Fast-2",
      successRate: 99.1,
      totalRuns: 640,
      lastActiveAt: "18 分钟前",
      config: {
        temperature: 0.1,
        maxTokens: 8192,
        timeoutSec: 30,
        tools: ["metrics.query"],
      },
      recentRuns: [],
    },
  ],
};

describe("AgentsDirectoryScreen", () => {
  it("渲染卡片网格与像素徽标，支持点击展开右侧抽屉及新建面板实时绘制像素徽标", async () => {
    const user = userEvent.setup();
    const onSelectAgent = vi.fn<(agentId: string) => void>();
    const onCreateAgent = vi.fn<(payload: AgentDirectoryCreatePayload) => void>();

    render(
      <AgentsDirectoryScreen
        data={SAMPLE_DIRECTORY_DATA}
        onSelectAgent={onSelectAgent}
        onCreateAgent={onCreateAgent}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agents-directory-card"]').length).toBe(2);
    expect(document.querySelectorAll('[data-slot="agents-directory-pixel-mark"]').length).toBe(2);

    const firstCard = document.querySelector<HTMLButtonElement>(
      '[data-slot="agents-directory-card"][data-agent-id="ag-triage"]',
    );
    expect(firstCard).toBeTruthy();
    if (firstCard) await user.click(firstCard);

    expect(onSelectAgent).toHaveBeenCalledWith("ag-triage");
    expect(document.querySelector('[data-slot="agents-directory-drawer"]')).toBeTruthy();
    expect(screen.getByText("支付回调延迟工单归类")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "新建智能体" }));
    expect(document.querySelector('[data-slot="agents-directory-create-dialog"]')).toBeTruthy();

    const previewSvg = document.querySelector('[data-slot="agents-directory-create-preview-mark"]');
    const initialPattern = previewSvg?.getAttribute("data-pixel-pattern");
    await user.type(screen.getByRole("textbox", { name: "智能体名称" }), "发布守护智能体");
    const updatedPattern = document
      .querySelector('[data-slot="agents-directory-create-preview-mark"]')
      ?.getAttribute("data-pixel-pattern");
    expect(updatedPattern).not.toBe(initialPattern);

    await user.type(screen.getByRole("textbox", { name: "核心职责" }), "灰度发布指标巡检");
    await user.click(screen.getByRole("button", { name: "创建智能体" }));

    expect(onCreateAgent).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "发布守护智能体",
        role: "灰度发布指标巡检",
        model: "Atlas-Reasoning-3",
      }),
    );
    expect(document.querySelectorAll('[data-slot="agents-directory-card"]').length).toBe(3);
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentsDirectoryScreen
        data={SAMPLE_DIRECTORY_DATA}
        formatValue={(v) => `[${v}]`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "agents", label: "智能体目录" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("共 [2] 个智能体")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentsDirectoryScreen
        data={{
          heading: "研发团队智能体花名册",
          members: [
            {
              key: "m-1",
              title: "代码评审智能体",
              duty: "提交风险与规范扫描",
              engine: "Nova-Coder-4",
              runs: 88,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          members: { key: string; title: string; duty: string; engine: string; runs: number }[];
        }): AgentsDirectoryData => ({
          title: raw.heading,
          agents: raw.members.map((member) => ({
            id: member.key,
            name: member.title,
            role: member.duty,
            description: member.duty,
            status: "active",
            model: member.engine,
            totalRuns: member.runs,
            lastActiveAt: "刚刚",
            config: { temperature: 0.1, maxTokens: 16384, timeoutSec: 30, tools: [] },
            recentRuns: [],
          })),
        })}
        labels={{ createButtonLabel: "注册新智能体" }}
      />,
    );

    expect(screen.getByText("研发团队智能体花名册")).toBeTruthy();
    expect(screen.getByRole("button", { name: "注册新智能体" })).toBeTruthy();

    rerender(
      <AgentsDirectoryScreen
        data={SAMPLE_DIRECTORY_DATA}
        status="error"
        error="智能体目录同步超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载目录" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载目录" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
