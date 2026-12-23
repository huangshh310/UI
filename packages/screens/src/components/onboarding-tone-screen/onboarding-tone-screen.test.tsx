import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingToneScreen,
  type AppShellData,
  type OnboardingToneConfig,
  type OnboardingToneScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_TONE_DATA: OnboardingToneScreenData = {
  title: "设定助手人设与回复语气",
  subtitle: "按业务场景选择语气、回复详略及不确定时的人工接管人。",
  stepNumber: 3,
  totalSteps: 4,
  steps: [
    { id: "sources", label: "知识来源", status: "completed" },
    { id: "brand", label: "品牌信息", status: "completed" },
    { id: "tone", label: "人设语气", status: "current" },
    { id: "ready", label: "上线就绪", status: "upcoming" },
  ],
  config: {
    assistantName: "星云顾问",
    tone: "professional",
    responseLength: "balanced",
    handoffTargetId: "cs-team",
  },
  handoffTargets: [
    {
      id: "cs-team",
      name: "客户成功值班组",
      role: "账单与开通支持",
      sla: "15 分钟内",
      monogram: "CS",
    },
    {
      id: "se-team",
      name: "解决方案架构组",
      role: "私有化与集成架构",
      sla: "30 分钟内",
      monogram: "SE",
    },
  ],
  samplePrompts: ["企业版如何开启单点登录？", "超出月度额度后会自动停服吗？"],
  previewReplies: {
    professional: {
      balanced: "依据企业版技术规格，管理员可在安全设置页直接配置 SAML 2.0 单点登录。",
    },
    friendly: {
      short: "您好！企业版开箱支持单点登录，在安全设置里几步就能配好。",
      balanced: "您好！企业版已经内置单点登录能力，打开安全设置即可按指引完成配置。",
    },
    concise: {
      short: "支持 SAML 2.0，前往安全设置启用。",
    },
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "onboarding", label: "助手引导" }],
};

describe("OnboardingToneScreen", () => {
  it("支持配置助手名称、切换语气与回复长度并实时更新试聊回复、发送试聊及继续/返回回调", async () => {
    const user = userEvent.setup();
    const onChangeConfig = vi.fn<(config: OnboardingToneConfig) => void>();
    const onContinue = vi.fn<(config: OnboardingToneConfig) => void>();
    const onBack = vi.fn<() => void>();
    const onSendTestPrompt = vi.fn<(prompt: string, config: OnboardingToneConfig) => void>();

    render(
      <OnboardingToneScreen
        data={SAMPLE_TONE_DATA}
        onChangeConfig={onChangeConfig}
        onContinue={onContinue}
        onBack={onBack}
        onSendTestPrompt={onSendTestPrompt}
      />,
    );

    expect(
      screen.getByText("依据企业版技术规格，管理员可在安全设置页直接配置 SAML 2.0 单点登录。"),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /友好亲和/ }));
    expect(
      screen.getByText("您好！企业版已经内置单点登录能力，打开安全设置即可按指引完成配置。"),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /精简/ }));
    expect(
      screen.getByText("您好！企业版开箱支持单点登录，在安全设置里几步就能配好。"),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /解决方案架构组/ }));
    expect(onChangeConfig).toHaveBeenLastCalledWith({
      assistantName: "星云顾问",
      tone: "friendly",
      responseLength: "short",
      handoffTargetId: "se-team",
    });

    const nameInput = screen.getByLabelText("助手名称");
    await user.clear(nameInput);
    await user.type(nameInput, "星辰助手");

    const promptInput = screen.getByLabelText("输入试聊问题");
    await user.type(promptInput, "如何导出审计日志？");
    await user.click(screen.getByRole("button", { name: "发送试聊" }));
    expect(onSendTestPrompt).toHaveBeenCalledWith("如何导出审计日志？", {
      assistantName: "星辰助手",
      tone: "friendly",
      responseLength: "short",
      handoffTargetId: "se-team",
    });
    expect(screen.getByText("如何导出审计日志？")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "上一步" }));
    expect(onBack).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "保存并继续" }));
    expect(onContinue).toHaveBeenCalledWith({
      assistantName: "星辰助手",
      tone: "friendly",
      responseLength: "short",
      handoffTargetId: "se-team",
    });
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <OnboardingToneScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配语气配置",
          botName: "Atlas 助理",
          owners: [{ key: "ops", label: "运维值班组", eta: "10 分钟" }],
        }}
        adapter={(raw: {
          heading: string;
          botName: string;
          owners: { key: string; label: string; eta: string }[];
        }) => ({
          title: raw.heading,
          config: {
            assistantName: raw.botName,
            tone: "concise",
            responseLength: "short",
            handoffTargetId: raw.owners[0]?.key ?? "",
          },
          handoffTargets: raw.owners.map((item) => ({
            id: item.key,
            name: item.label,
            sla: item.eta,
          })),
        })}
        labels={{ continueAction: "进入就绪确认" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配语气配置")).toBeTruthy();
    expect(screen.getByRole("button", { name: "进入就绪确认" })).toBeTruthy();

    rerender(<OnboardingToneScreen status="loading" labels={{ loading: "正在加载人设配置" }} />);
    expect(screen.getByText("正在加载人设配置")).toBeTruthy();

    rerender(<OnboardingToneScreen status="empty" labels={{ empty: "暂无人设与语气配置" }} />);
    expect(screen.getByText("暂无人设与语气配置")).toBeTruthy();

    rerender(
      <OnboardingToneScreen
        status="error"
        error="人设配置模板获取失败"
        onRetry={onRetry}
        labels={{ retry: "重试加载语气模板" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试加载语气模板" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
