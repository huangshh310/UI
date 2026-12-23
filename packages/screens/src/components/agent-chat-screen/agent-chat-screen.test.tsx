import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentChatScreen,
  type AgentBriefValues,
  type AgentChatScreenData,
  type AgentWorkerItem,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const AGENT_CHAT_SAMPLE: AgentChatScreenData = {
  sessionTitle: "Q4 上线灰度评估",
  orchestratorName: "编排主管",
  orchestratorStatus: "running",
  messages: [
    {
      id: "m-1",
      role: "orchestrator",
      sender: "编排主管",
      stepTag: "步骤 1",
      content: "已分配调研员与测试校验员并行核查灰度风险。",
      timestamp: "10:12",
      artifacts: ["risk-matrix.md"],
    },
  ],
  quickReplies: ["加快测试子智能体进度"],
  subagents: [
    {
      id: "ag-1",
      name: "架构调研员",
      role: "依赖分析",
      status: "running",
      currentStep: "核对账单服务接口兼容性",
      progress: 68,
      updatedAt: "刚刚",
    },
    {
      id: "ag-2",
      name: "回归校验员",
      role: "测试验证",
      status: "done",
      currentStep: "端到端核心链路回归通过",
      progress: 100,
    },
  ],
  brief: {
    title: "任务简报",
    fields: [
      { id: "goal", label: "发布目标", type: "text", value: "完成 10% 灰度放量", required: true },
      {
        id: "priority",
        label: "优先级",
        type: "select",
        value: "p0",
        options: [
          { value: "p0", label: "P0 紧急" },
          { value: "p1", label: "P1 常规" },
        ],
      },
      { id: "tags", label: "关联模块", type: "tags", value: ["支付"] },
    ],
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "agents", label: "多智能体协作" }],
};

describe("AgentChatScreen", () => {
  it("支持编排对话发送、子智能体切换以及任务简报编辑校验与提交", async () => {
    const user = userEvent.setup();
    const onSendMessage = vi.fn<(content: string) => void>();
    const onSelectAgent = vi.fn<(agent: AgentWorkerItem) => void>();
    const onBriefChange = vi.fn<(values: AgentBriefValues, fieldId: string) => void>();
    const onSubmitBrief = vi.fn<(values: AgentBriefValues) => void>();

    render(
      <AgentChatScreen
        data={AGENT_CHAT_SAMPLE}
        onSendMessage={onSendMessage}
        onSelectAgent={onSelectAgent}
        onBriefChange={onBriefChange}
        onSubmitBrief={onSubmitBrief}
      />,
    );

    expect(screen.getByText("risk-matrix.md")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "加快测试子智能体进度" }));
    await user.click(screen.getByRole("button", { name: "发送指令" }));
    expect(onSendMessage).toHaveBeenCalledWith("加快测试子智能体进度");

    await user.click(screen.getByRole("button", { name: /回归校验员/ }));
    expect(onSelectAgent).toHaveBeenCalledWith(AGENT_CHAT_SAMPLE.subagents?.[1]);

    const goalInput = screen.getByLabelText(/发布目标/);
    await user.clear(goalInput);
    await user.click(screen.getByRole("button", { name: "更新并同步简报" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(onSubmitBrief).not.toHaveBeenCalled();

    await user.type(goalInput, "完成 25% 灰度放量");
    await user.selectOptions(screen.getByLabelText("优先级"), "p1");
    await user.type(screen.getByPlaceholderText("输入标签后回车…"), "账单");
    await user.click(screen.getByRole("button", { name: "添加" }));
    await user.click(screen.getByRole("button", { name: "更新并同步简报" }));

    expect(onBriefChange).toHaveBeenCalled();
    expect(onSubmitBrief).toHaveBeenCalledWith({
      goal: "完成 25% 灰度放量",
      priority: "p1",
      tags: ["支付", "账单"],
    });
  });

  it("支持 adapter、loading/empty/error 状态、labels 覆盖与 inset 外壳", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentChatScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{ title: "安全巡检编排", worker: "审计员" }}
        adapter={(raw: { title: string; worker: string }) => ({
          sessionTitle: raw.title,
          subagents: [
            {
              id: "w-1",
              name: raw.worker,
              role: "安全检查",
              status: "running",
              currentStep: "扫描策略文件",
              progress: 40,
            },
          ],
        })}
      />,
    );

    expect(screen.getByText("安全巡检编排")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<AgentChatScreen status="loading" labels={{ loading: "连接编排器中" }} />);
    expect(screen.getByText("连接编排器中")).toBeTruthy();

    rerender(<AgentChatScreen status="empty" labels={{ empty: "暂无协作会话" }} />);
    expect(screen.getByText("暂无协作会话")).toBeTruthy();

    rerender(
      <AgentChatScreen
        status="error"
        error="编排服务连接中断"
        onRetry={onRetry}
        labels={{ retry: "重连编排器" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重连编排器" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
