import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiVoiceStage } from "../../index.js";

afterEach(cleanup);

describe("AiVoiceStage", () => {
  it("支持静音切换、字幕显隐，结束会话与重新连线经回调触发", async () => {
    const user = userEvent.setup();
    const onEndSession = vi.fn<() => void>();
    const onReconnect = vi.fn<() => void>();
    const onMutedChange = vi.fn<(muted: boolean) => void>();

    render(
      <AiVoiceStage
        caption="帮我规划周五的发布检查单"
        onEndSession={onEndSession}
        onReconnect={onReconnect}
        onMutedChange={onMutedChange}
      />,
    );
    expect(screen.getByText("正在聆听你的声音…")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "静音麦克风" }));
    expect(onMutedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("语音通话已暂停")).toBeTruthy();
    expect(screen.getByText("PAUSED")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "隐藏实时字幕" }));
    expect(screen.queryByText("帮我规划周五的发布检查单")).toBeNull();

    await user.click(screen.getByRole("button", { name: "结束语音会话" }));
    expect(onEndSession).toHaveBeenCalledTimes(1);
    expect(screen.getByText("语音会话已结束")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重新连线" }));
    expect(onReconnect).toHaveBeenCalledTimes(1);
    expect(screen.getByText("正在聆听你的声音…")).toBeTruthy();
  });

  it("未提供回调与字幕时不渲染结束按钮、字幕区与字幕开关，也不内置示例对话", () => {
    const { container } = render(<AiVoiceStage />);
    expect(screen.queryByRole("button", { name: "结束语音会话" })).toBeNull();
    expect(screen.queryByRole("button", { name: "隐藏实时字幕" })).toBeNull();
    expect(container.querySelector('[data-slot="ai-voice-stage-caption"]')).toBeNull();
  });

  it("受控 state 与 ended 只回调不自行切换", async () => {
    const user = userEvent.setup();
    const onStateChange = vi.fn<(state: string) => void>();
    const onEndedChange = vi.fn<(ended: boolean) => void>();
    render(
      <AiVoiceStage
        state="speaking"
        onStateChange={onStateChange}
        ended={false}
        onEndedChange={onEndedChange}
        onEndSession={() => {}}
      />,
    );

    await user.click(screen.getByRole("button", { name: "静音麦克风" }));
    expect(onStateChange).toHaveBeenCalledWith("idle");
    expect(screen.getByText("语音回复播放中…")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "结束语音会话" }));
    expect(onEndedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("语音会话已结束")).toBeNull();
  });

  it("支持 obsidian 风格、模型与时长读数、用户字幕标识与 labels 覆盖", () => {
    const { container } = render(
      <AiVoiceStage
        variant="obsidian"
        defaultState="speaking"
        model="Voice · Realtime"
        duration="01:24"
        speaker="user"
        caption="帮我规划周五的发布检查单"
        labels={{ speakerUser: "Me", speaking: "Speaking…" }}
        style={{ maxWidth: 400 }}
      />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="ai-voice-stage"]');
    expect(root?.getAttribute("data-variant")).toBe("obsidian");
    expect(root?.style.maxWidth).toBe("400px");
    expect(screen.getByText("Voice · Realtime")).toBeTruthy();
    expect(screen.getByText("01:24")).toBeTruthy();
    expect(screen.getByText("Me")).toBeTruthy();
    expect(screen.getByText("Speaking…")).toBeTruthy();
  });
});
