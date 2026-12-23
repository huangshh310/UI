import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingScreen,
  type AppShellData,
  type OnboardingAgentDraft,
  type OnboardingCompletionSummary,
  type OnboardingInvitedMember,
  type OnboardingScreenData,
  type OnboardingStepId,
  type OnboardingToolItem,
  type OnboardingWorkspaceDraft,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_ONBOARDING_DATA: OnboardingScreenData = {
  title: "启动 Nova AI 工作区",
  subtitle: "4 步完成团队空间、工具连接与首位智能体初始化。",
  workspace: { name: "星衡产品部", teamSize: "11-50", domain: "xingheng-prod" },
  tools: [
    {
      id: "tool-docs",
      name: "知识文档库",
      category: "知识",
      description: "自动同步团队说明文档与接口手册。",
      monogram: "WD",
      enabled: true,
      recommended: true,
    },
    {
      id: "tool-ticket",
      name: "工单协同台",
      category: "支持",
      description: "接入客户工单队列并生成处理摘要。",
      monogram: "TK",
      enabled: false,
    },
  ],
  members: [{ id: "m-1", email: "lin@nova.example", role: "管理员", status: "sent" }],
  agent: { name: "星衡客服助手", role: "客户支持专员" },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "onboarding", label: "工作区引导" }],
};

describe("OnboardingScreen", () => {
  it("支持四阶段表单/开关/邀请/智能体创建、检查清单进度联动与完成回调", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn<(stepId: OnboardingStepId) => void>();
    const onSaveWorkspace = vi.fn<(workspace: OnboardingWorkspaceDraft) => void>();
    const onToggleTool = vi.fn<(id: string, enabled: boolean, tool: OnboardingToolItem) => void>();
    const onInviteMember = vi.fn<(member: OnboardingInvitedMember) => void>();
    const onCreateAgent = vi.fn<(agent: OnboardingAgentDraft) => void>();
    const onFinishOnboarding = vi.fn<(summary: OnboardingCompletionSummary) => void>();

    render(
      <OnboardingScreen
        data={SAMPLE_ONBOARDING_DATA}
        onStepChange={onStepChange}
        onSaveWorkspace={onSaveWorkspace}
        onToggleTool={onToggleTool}
        onInviteMember={onInviteMember}
        onCreateAgent={onCreateAgent}
        onFinishOnboarding={onFinishOnboarding}
      />,
    );

    expect(screen.getByText("已完成 0 / 4")).toBeTruthy();

    const workspaceInput = screen.getByLabelText("工作区名称");
    await user.clear(workspaceInput);
    await user.type(workspaceInput, "星衡智研工作区");
    await user.click(screen.getByRole("button", { name: /51–200 人/ }));
    await user.click(screen.getByRole("button", { name: "保存并继续" }));

    expect(onSaveWorkspace).toHaveBeenCalledWith(
      expect.objectContaining({ name: "星衡智研工作区", teamSize: "51-200" }),
    );
    expect(onStepChange).toHaveBeenCalledWith("tools");
    expect(screen.getByText("已完成 1 / 4")).toBeTruthy();

    const ticketSwitch = screen.getByRole("switch", { name: /工单协同台/ });
    await user.click(ticketSwitch);
    expect(onToggleTool).toHaveBeenCalledWith(
      "tool-ticket",
      true,
      expect.objectContaining({ id: "tool-ticket", enabled: true }),
    );
    expect(screen.getByText("已完成 2 / 4")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(onStepChange).toHaveBeenCalledWith("members");

    await user.type(screen.getByLabelText("成员邮箱"), "chen@nova.example");
    await user.click(screen.getByRole("button", { name: "发送邀请" }));
    expect(onInviteMember).toHaveBeenCalledWith(
      expect.objectContaining({ email: "chen@nova.example", status: "sent" }),
    );
    expect(screen.getByText("chen@nova.example")).toBeTruthy();
    expect(screen.getByText("已完成 3 / 4")).toBeTruthy();

    const checklist = screen.getByRole("region", { name: /新手引导检查清单/ });
    await user.click(within(checklist).getByRole("button", { name: "创建首位智能体" }));
    expect(onStepChange).toHaveBeenCalledWith("agent");

    const agentInput = screen.getByLabelText("智能体名称");
    await user.clear(agentInput);
    await user.type(agentInput, "星衡研发助手");
    await user.click(screen.getByRole("button", { name: "确认创建智能体" }));
    expect(onCreateAgent).toHaveBeenCalledWith(expect.objectContaining({ name: "星衡研发助手" }));
    expect(screen.getByText("已完成 4 / 4")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "进入工作台" }));
    expect(onFinishOnboarding).toHaveBeenCalledWith(
      expect.objectContaining({
        workspace: expect.objectContaining({ name: "星衡智研工作区" }),
        enabledToolIds: expect.arrayContaining(["tool-docs", "tool-ticket"]),
      }),
    );
  });

  it("支持 adapter、loading/empty/error 状态、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <OnboardingScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "已适配空间向导",
          org: "云帆协作",
          connectors: [{ key: "c-1", title: "数据看板", desc: "同步指标报表", on: true }],
        }}
        adapter={(raw: {
          heading: string;
          org: string;
          connectors: { key: string; title: string; desc: string; on: boolean }[];
        }) => ({
          title: raw.heading,
          workspace: { name: raw.org, teamSize: "1-10" },
          tools: raw.connectors.map((c) => ({
            id: c.key,
            name: c.title,
            description: c.desc,
            enabled: c.on,
          })),
        })}
        labels={{ saveWorkspaceAction: "确认空间信息" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("已适配空间向导")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确认空间信息" })).toBeTruthy();

    rerender(<OnboardingScreen status="loading" labels={{ loading: "正在加载引导配置" }} />);
    expect(screen.getByText("正在加载引导配置")).toBeTruthy();

    rerender(<OnboardingScreen status="empty" labels={{ empty: "暂无初始化引导任务" }} />);
    expect(screen.getByText("暂无初始化引导任务")).toBeTruthy();

    rerender(
      <OnboardingScreen
        status="error"
        error="工作区引导配置加载失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
