import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiAgentCockpitBlock, type AiAgentCockpitData, type AiCockpitMode } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AiAgentCockpitData = {
  tokens: 1420,
  reasoningDuration: "1.4s",
  reasoningTokens: "320 tok",
  reasoningSteps: [
    { id: "r1", title: "解析上下文约束", duration: "0.5s" },
    { id: "r2", title: "生成结构化输出", duration: "0.9s" },
  ],
  quickPrompts: ["检查对比度", "导出类型报告"],
  lastPrompt: "已就绪",
  voiceLocale: "中 / EN",
  voiceMeta: "48kHz · 在线",
  voiceTranscript: "正在实时转写语音指令",
};

interface CockpitApiPayload {
  tokenUsage: number;
  suggestions: string[];
  chain: { key: string; summary: string }[];
  recent?: string;
}

describe("AiAgentCockpitBlock", () => {
  it("渲染使用者提供的数据，支持切换模式并触发快捷指令与输入回调", async () => {
    const user = userEvent.setup();
    const onRunPrompt = vi.fn<(prompt: string, mode: AiCockpitMode) => void>();
    const onModeChange = vi.fn<(mode: AiCockpitMode) => void>();

    render(
      <AiAgentCockpitBlock
        data={SAMPLE_DATA}
        onRunPrompt={onRunPrompt}
        onModeChange={onModeChange}
      />,
    );
    expect(screen.getByText("多模态智能体驾驶舱")).toBeTruthy();
    expect(screen.getByText("解析上下文约束")).toBeTruthy();

    await user.click(screen.getByRole("radio", { name: /实时语音/ }));
    expect(onModeChange).toHaveBeenCalledWith("voice");
    expect(screen.getByText("48kHz · 在线")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "检查对比度" }));
    expect(onRunPrompt).toHaveBeenCalledWith("检查对比度", "voice");

    await user.type(screen.getByRole("textbox", { name: "输入智能体指令" }), "运行检查{Enter}");
    expect(onRunPrompt).toHaveBeenCalledWith("运行检查", "voice");
  });

  it("未提供 onRunPrompt 时不渲染指令输入框，支持受控模式与 studio 变体", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn<(mode: AiCockpitMode) => void>();
    const { container } = render(
      <AiAgentCockpitBlock
        data={SAMPLE_DATA}
        mode="research"
        onModeChange={onModeChange}
        variant="studio"
        compact
        title="深度研究驾驶舱"
      />,
    );

    const root = container.querySelector('[data-slot="ai-agent-cockpit-block"]');
    expect(root?.getAttribute("data-variant")).toBe("studio");
    expect(screen.getByText("深度研究驾驶舱")).toBeTruthy();
    expect(screen.getByText("深度推理中")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();

    await user.click(screen.getByRole("radio", { name: /智能对话/ }));
    expect(onModeChange).toHaveBeenCalledWith("chat");
    expect(screen.getByText("深度推理中")).toBeTruthy();
  });

  it("通过 adapter 转换接口数据并覆盖 formatValue 与 labels", () => {
    const payload: CockpitApiPayload = {
      tokenUsage: 2560,
      suggestions: ["Run audit"],
      chain: [{ key: "c1", summary: "Verify schema" }],
      recent: "Init",
    };
    render(
      <AiAgentCockpitBlock
        title="Agent Console"
        data={payload}
        adapter={(src: CockpitApiPayload) => ({
          tokens: src.tokenUsage,
          quickPrompts: src.suggestions,
          reasoningSteps: src.chain.map((step) => ({ id: step.key, title: step.summary })),
          lastPrompt: src.recent,
        })}
        formatValue={(tokens) => `${(tokens / 1000).toFixed(1)}k tokens`}
        labels={{
          tokensPrefix: "Used",
          badgeChat: "Ready",
          voiceChannelTitle: "Live voice",
        }}
        onRunPrompt={() => {}}
      />,
    );
    expect(screen.getByText("2.6k tokens")).toBeTruthy();
    expect(screen.getByText("Ready")).toBeTruthy();
    expect(screen.getByText("Live voice")).toBeTruthy();
    expect(screen.getByText("Verify schema")).toBeTruthy();
  });

  it("缺省数据进入空态，支持 loading / error 与重试、刷新回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onRefresh = vi.fn<() => void>();
    const { rerender } = render(
      <AiAgentCockpitBlock title="多模态驾驶舱" labels={{ empty: "等待会话连接" }} />,
    );
    expect(screen.getByText("多模态驾驶舱")).toBeTruthy();
    expect(screen.getByText("等待会话连接")).toBeTruthy();

    rerender(<AiAgentCockpitBlock title="多模态驾驶舱" status="loading" onRefresh={onRefresh} />);
    expect(
      document.querySelector('[data-slot="ai-agent-cockpit-block"]')?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "刷新驾驶舱" }).hasAttribute("disabled")).toBe(true);

    rerender(
      <AiAgentCockpitBlock
        title="多模态驾驶舱"
        status="error"
        error="智能体会话断开"
        onRetry={onRetry}
        onRefresh={onRefresh}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("智能体会话断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    await user.click(screen.getByRole("button", { name: "刷新驾驶舱" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
