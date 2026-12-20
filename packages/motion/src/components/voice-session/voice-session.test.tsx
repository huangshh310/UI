import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VoiceSession } from "./index.js";
import type { VoiceTurn } from "./index.js";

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

describe("VoiceSession", () => {
  it("渲染字幕、端到端预算状态与分段延迟，支持暂停和插话交互", () => {
    const onPauseChange = vi.fn<(paused: boolean) => void>();
    const onBargeIn = vi.fn<() => void>();

    render(
      <VoiceSession
        agent={{ id: "a1", name: "客服语音助手" }}
        budgetMs={800}
        durationLabel="01:46"
        onBargeIn={onBargeIn}
        onPauseChange={onPauseChange}
        status="speaking"
        turns={TURNS}
      />,
    );

    expect(screen.getByText("625 ms 端到端")).toBeDefined();
    expect(screen.getByText("低于预算 175 ms")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "插话" }));
    expect(onBargeIn).toHaveBeenCalledTimes(1);

    const pauseBtn = screen.getByRole("button", { name: "暂停" });
    fireEvent.click(pauseBtn);
    expect(onPauseChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "继续" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("支持展开设置弹层并在超预算时展示告警状态", () => {
    const onSelect = vi.fn<() => void>();
    render(
      <VoiceSession
        agent={{ id: "a1", name: "客服语音助手" }}
        budgetMs={500}
        settings={[
          {
            id: "budget",
            label: "延迟预算",
            options: [{ id: "b500", label: "500 ms", active: true, onSelect }],
          },
        ]}
        status="listening"
        turns={TURNS}
      />,
    );

    expect(screen.getByText("超出预算 125 ms")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "语音会话设置" }));
    fireEvent.click(screen.getByRole("button", { name: "500 ms" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
