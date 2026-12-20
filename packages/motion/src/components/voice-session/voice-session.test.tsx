import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VoiceSession, type VoiceSessionData, type VoiceTurn } from "../../index.js";

afterEach(cleanup);

const TURNS: readonly VoiceTurn[] = [
  {
    id: "t1",
    speaker: "person",
    text: "帮我查一下最近的发票状态。",
  },
  {
    id: "t2",
    speaker: "agent",
    text: "已查到 10 月账单已结清，11 月待付款。",
    responseMs: 625,
    latency: {
      endpoint: 120,
      transcribe: 145,
      model: 210,
      voice: 110,
      network: 40,
    },
  },
];

const SESSION: VoiceSessionData = {
  agent: { id: "a1", name: "客服语音助手" },
  state: "speaking",
  turns: TURNS,
  durationMs: 106_000,
};

interface RawCallSnapshot {
  bot: { key: string; label: string };
  phase: "listening" | "speaking";
  elapsedSec: number;
  messages: { id: string; role: "user" | "assistant"; body: string; e2e?: number }[];
}

describe("VoiceSession", () => {
  it("渲染字幕、端到端预算状态与分段延迟，支持暂停和插话交互", () => {
    const onPauseChange = vi.fn<(paused: boolean) => void>();
    const onBargeIn = vi.fn<() => void>();

    render(
      <VoiceSession
        budgetMs={800}
        data={SESSION}
        onBargeIn={onBargeIn}
        onPauseChange={onPauseChange}
      />,
    );

    expect(screen.getByText("625 ms 端到端")).toBeDefined();
    expect(screen.getByText("低于预算 175 ms")).toBeDefined();
    expect(screen.getByText("01:46")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "插话" }));
    expect(onBargeIn).toHaveBeenCalledTimes(1);

    const pauseBtn = screen.getByRole("button", { name: "暂停" });
    fireEvent.click(pauseBtn);
    expect(onPauseChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "继续" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("支持展开设置弹层并在超预算时展示告警状态，未提供回调时不渲染动作入口", () => {
    const onSettingChange = vi.fn<(sectionId: string, optionId: string) => void>();
    render(
      <VoiceSession
        budgetMs={500}
        data={{ ...SESSION, state: "listening" }}
        onSettingChange={onSettingChange}
        settings={[
          {
            id: "budget",
            label: "延迟预算",
            value: "b500",
            options: [
              { id: "b500", label: "500 ms" },
              { id: "b800", label: "800 ms" },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText("超出预算 125 ms")).toBeDefined();
    expect(screen.queryByRole("button", { name: "暂停" })).toBeNull();
    expect(screen.queryByRole("button", { name: "插话" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "语音会话设置" }));
    fireEvent.click(screen.getByRole("button", { name: "800 ms" }));
    expect(onSettingChange).toHaveBeenCalledWith("budget", "b800");
  });

  it("支持 adapter 转换、受控 settingsOpen、自定义格式化与 labels 覆盖", () => {
    const onSettingsOpenChange = vi.fn<(open: boolean) => void>();
    const raw: RawCallSnapshot = {
      bot: { key: "voice-ops", label: "Ops Voice" },
      phase: "listening",
      elapsedSec: 95,
      messages: [
        { id: "m1", role: "user", body: "Check node status." },
        { id: "m2", role: "assistant", body: "All nodes healthy.", e2e: 480 },
      ],
    };

    render(
      <VoiceSession
        data={raw}
        adapter={(src: RawCallSnapshot): VoiceSessionData => ({
          agent: { id: src.bot.key, name: src.bot.label },
          state: src.phase,
          durationMs: src.elapsedSec * 1000,
          turns: src.messages.map((m) => ({
            id: m.id,
            speaker: m.role === "assistant" ? "agent" : "person",
            text: m.body,
            responseMs: m.e2e,
          })),
        })}
        formatLatency={(ms) => `${(ms / 1000).toFixed(2)}s`}
        formatDuration={(ms) => `${Math.round(ms / 1000)}s`}
        labels={{
          listening: "Listening",
          person: "You",
          turnCount: (n) => `${n} turns`,
          p50: (v) => `Median ${v}`,
        }}
        settings={[
          { id: "mode", label: "Mode", value: "fast", options: [{ id: "fast", label: "Fast" }] },
        ]}
        onSettingChange={() => {}}
        settingsOpen={false}
        onSettingsOpenChange={onSettingsOpenChange}
      />,
    );

    expect(screen.getByText("Listening")).toBeDefined();
    expect(screen.getByText("95s")).toBeDefined();
    expect(screen.getByText("2 turns")).toBeDefined();
    expect(screen.getByText("Median 0.48s")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "语音会话设置" }));
    expect(onSettingsOpenChange).toHaveBeenCalledWith(true);
  });

  it("支持空态、加载态与带重试的错误态，并保持标题栏可见", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <VoiceSession title="实时助手" labels={{ empty: "等待接通语音会话" }} />,
    );
    expect(screen.getByText("实时助手")).toBeDefined();
    expect(screen.getByText("等待接通语音会话")).toBeDefined();

    rerender(<VoiceSession title="实时助手" status="loading" />);
    expect(document.querySelector('[data-slot="voice-session"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <VoiceSession title="实时助手" status="error" error="音频通道已断开" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("音频通道已断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
