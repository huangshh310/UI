import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingReadyScreen,
  type AppShellData,
  type OnboardingReadyLaunchPayload,
  type OnboardingReadyScreenData,
  type OnboardingReadySectionId,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_READY_DATA: OnboardingReadyScreenData = {
  title: "配置摘要与上线就绪",
  subtitle: "核对全部前序配置与上线前自检结果，确认后激活助手并进入控制台。",
  stepNumber: 4,
  totalSteps: 4,
  steps: [
    { id: "sources", label: "知识来源", status: "completed" },
    { id: "brand", label: "品牌与简称", status: "completed" },
    { id: "tone", label: "人设与语气", status: "completed" },
    { id: "ready", label: "上线就绪", status: "current" },
  ],
  sources: [
    { id: "src-docs", name: "产品帮助文档中心", kind: "站点索引", itemCount: 148, status: "ready" },
    { id: "src-faq", name: "企业版计费常见问题", kind: "知识表", itemCount: 36, status: "ready" },
  ],
  brand: {
    name: "Nova Studio",
    shortName: "Nova",
    monogram: "NS",
    domain: "docs.nova.example",
    tagline: "跨框架 UI 组件平台",
  },
  tone: {
    assistantName: "星云产品顾问",
    toneLabel: "专业严谨",
    lengthLabel: "均衡",
    styleNote: "先给清晰结论，再补充关键操作路径与边界条件。",
  },
  handoff: {
    targetName: "客户成功值班组",
    sla: "15 分钟响应",
    triggers: ["知识库低置信度", "账单与退款咨询", "用户主动要求人工"],
  },
  checks: [
    { id: "chk-1", label: "知识源索引健康", detail: "2 项来源已完成向量化", status: "passed" },
    { id: "chk-2", label: "品牌口径校验", detail: "全称与简称已同步", status: "passed" },
    { id: "chk-3", label: "语气策略加载", detail: "专业严谨 · 均衡回复", status: "passed" },
    { id: "chk-4", label: "人工转接链路", detail: "已绑定值班队列", status: "passed" },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "onboarding", label: "助手引导" }],
};

describe("OnboardingReadyScreen", () => {
  it("展示 4 组配置摘要卡片、自检状态条并支持独立编辑入口与激活助手回调", async () => {
    const user = userEvent.setup();
    const onEditSection = vi.fn<(sectionId: OnboardingReadySectionId) => void>();
    const onLaunchAssistant = vi.fn<(payload: OnboardingReadyLaunchPayload) => void>();
    const onBack = vi.fn<() => void>();

    render(
      <OnboardingReadyScreen
        data={SAMPLE_READY_DATA}
        onEditSection={onEditSection}
        onLaunchAssistant={onLaunchAssistant}
        onBack={onBack}
      />,
    );

    expect(screen.getByText("产品帮助文档中心")).toBeTruthy();
    expect(screen.getAllByText("Nova Studio").length).toBeGreaterThan(0);
    expect(screen.getByText("Nova")).toBeTruthy();
    expect(screen.getByText("星云产品顾问")).toBeTruthy();
    expect(screen.getByText("客户成功值班组")).toBeTruthy();
    expect(screen.getByText("4 / 4 项已通过")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "编辑知识来源清单" }));
    expect(onEditSection).toHaveBeenCalledWith("sources");

    await user.click(screen.getByRole("button", { name: "编辑品牌名称与简称" }));
    expect(onEditSection).toHaveBeenCalledWith("brand");

    await user.click(screen.getByRole("button", { name: "编辑助手语气与回复长度" }));
    expect(onEditSection).toHaveBeenCalledWith("tone");

    await user.click(screen.getByRole("button", { name: "编辑人工接管规则" }));
    expect(onEditSection).toHaveBeenCalledWith("handoff");

    await user.click(screen.getByRole("button", { name: "返回修改" }));
    expect(onBack).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "激活助手并进入控制台" }));
    expect(onLaunchAssistant).toHaveBeenCalledWith({
      assistantName: "星云产品顾问",
      brandName: "Nova Studio",
      sourceCount: 2,
      passedChecks: 4,
      totalChecks: 4,
    });
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <OnboardingReadyScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配就绪页",
          org: { full: "Atlas Ops", abbr: "Atlas" },
          bot: { name: "Atlas 运维助理", tone: "简洁高效", length: "精简" },
        }}
        adapter={(raw: {
          heading: string;
          org: { full: string; abbr: string };
          bot: { name: string; tone: string; length: string };
        }) => ({
          title: raw.heading,
          brand: { name: raw.org.full, shortName: raw.org.abbr },
          tone: {
            assistantName: raw.bot.name,
            toneLabel: raw.bot.tone,
            lengthLabel: raw.bot.length,
          },
        })}
        labels={{ launchAssistantAction: "立即上线运维助手" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配就绪页")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即上线运维助手" })).toBeTruthy();

    rerender(<OnboardingReadyScreen status="loading" labels={{ loading: "正在汇总配置摘要" }} />);
    expect(screen.getByText("正在汇总配置摘要")).toBeTruthy();

    rerender(<OnboardingReadyScreen status="empty" labels={{ empty: "暂无可激活的配置摘要" }} />);
    expect(screen.getByText("暂无可激活的配置摘要")).toBeTruthy();

    rerender(
      <OnboardingReadyScreen
        status="error"
        error="上线前自检服务暂不可用"
        onRetry={onRetry}
        labels={{ retry: "重新执行上线自检" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新执行上线自检" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
