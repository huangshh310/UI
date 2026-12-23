import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AssistantHomeScreen,
  type AppShellData,
  type AssistantHomeScreenData,
  type AssistantHomeSubmitPayload,
  type AssistantHomeSuggestion,
} from "../../index.js";

afterEach(cleanup);

const HOME_SAMPLE: AssistantHomeScreenData = {
  greetingEyebrow: "智能工作台",
  greeting: "你好，林澈",
  subtitle: "输入任务目标或选取下方快捷起点开始协作。",
  tools: [
    { id: "web", label: "联网搜索", defaultEnabled: true },
    { id: "reason", label: "深度推理" },
    { id: "code", label: "代码执行" },
  ],
  models: [
    { id: "nova-pro", name: "Nova Pro 4", badge: "旗舰" },
    { id: "nova-fast", name: "Nova Fast", badge: "极速" },
  ],
  apps: [
    { id: "docs", name: "知识库文档", connected: true },
    { id: "repo", name: "研发代码仓", connected: false },
  ],
  suggestions: [
    {
      id: "sug-1",
      title: "季度复盘摘要",
      category: "分析",
      prompt: "帮我整理本季度核心增长指标与异常波动原因",
    },
    {
      id: "sug-2",
      title: "接口设计评审",
      category: "工程",
      prompt: "审查订单服务的幂等接口设计并给出改进清单",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "home", label: "新建对话" }],
};

describe("AssistantHomeScreen", () => {
  it("渲染欢迎语、工具开关、模型切换、应用开关与推荐卡片回填发送", async () => {
    const user = userEvent.setup();
    const onToggleTool = vi.fn<(id: string, enabled: boolean) => void>();
    const onToggleApp = vi.fn<(id: string, enabled: boolean) => void>();
    const onModelChange = vi.fn<(id: string) => void>();
    const onSelectSuggestion = vi.fn<(item: AssistantHomeSuggestion) => void>();
    const onSendPrompt = vi.fn<(payload: AssistantHomeSubmitPayload) => void>();

    render(
      <AssistantHomeScreen
        data={HOME_SAMPLE}
        onToggleTool={onToggleTool}
        onToggleApp={onToggleApp}
        onModelChange={onModelChange}
        onSelectSuggestion={onSelectSuggestion}
        onSendPrompt={onSendPrompt}
      />,
    );

    expect(screen.getByRole("heading", { name: "你好，林澈" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "深度推理" }));
    expect(onToggleTool).toHaveBeenCalledWith("reason", true);

    await user.click(screen.getByRole("switch", { name: "研发代码仓" }));
    expect(onToggleApp).toHaveBeenCalledWith("repo", true);

    await user.click(screen.getByRole("button", { name: /选择对话模型/ }));
    await user.click(screen.getByRole("menuitemradio", { name: /Nova Fast/ }));
    expect(onModelChange).toHaveBeenCalledWith("nova-fast");

    await user.click(screen.getByRole("button", { name: /季度复盘摘要/ }));
    expect(onSelectSuggestion).toHaveBeenCalledWith(HOME_SAMPLE.suggestions?.[0]);
    const input = screen.getByRole("textbox", { name: "输入提示词" });
    expect((input as HTMLTextAreaElement).value).toContain("季度核心增长指标");

    await user.click(screen.getByRole("button", { name: "发送提示词" }));
    expect(onSendPrompt).toHaveBeenCalledWith({
      prompt: "帮我整理本季度核心增长指标与异常波动原因",
      modelId: "nova-fast",
      enabledToolIds: ["web", "reason"],
      enabledAppIds: ["docs", "repo"],
    });
  });

  it("支持 adapter、数据状态、重试回调、labels 覆盖与 inset 外壳包裹", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AssistantHomeScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{ headline: "欢迎回到任务中心" }}
        adapter={(raw: { headline: string }) => ({ greeting: raw.headline })}
      />,
    );

    expect(screen.getByText("欢迎回到任务中心")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<AssistantHomeScreen status="loading" labels={{ loading: "正在准备助手" }} />);
    expect(screen.getByText("正在准备助手")).toBeTruthy();

    rerender(<AssistantHomeScreen status="empty" labels={{ empty: "暂无起始模板" }} />);
    expect(screen.getByText("暂无起始模板")).toBeTruthy();

    rerender(
      <AssistantHomeScreen
        status="error"
        error="配置加载异常"
        onRetry={onRetry}
        labels={{ retry: "重新加载首页" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载首页" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
