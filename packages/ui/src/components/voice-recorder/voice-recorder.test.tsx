/**
 * VoiceRecorder 的行为规约。
 *
 * 只覆盖组件自己做出的行为决定：
 * - 状态机渲染（idle/recording/error 三态的文案、按钮可用性与着色语义）；
 * - 录音状态由 role=status 文本承载、波形装饰性 aria-hidden；
 * - 时长格式化与 tabular-nums 等宽数字；
 * - 实时电平直写 DOM style（不走 React state）：注入 levels 经 rAF 落到竖条 transform；
 * - prefers-reduced-motion 下滚动波形降级为静态电平柱；
 * - 组件不自动请求麦克风（无 getUserMedia 调用）。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatVoiceDuration, VoiceRecorder } from "../../index.js";

/** 控制 matchMedia 的减弱动效返回值 */
const mockReducedMotion = (reduced: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: reduced,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
};

/** 推进若干动画帧（jsdom rAF 以 16ms 定时器模拟） */
const advanceFrames = (frames: number) => {
  act(() => {
    vi.advanceTimersByTime(frames * 17);
  });
};

const readBars = (container: HTMLElement): HTMLElement[] =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="voice-recorder-bar"]'));

/** 从竖条的内联 transform 解析 scaleY 数值 */
const scaleOf = (bar: HTMLElement | undefined): number => {
  const match = /scaleY\(([\d.]+)\)/.exec(bar?.style.transform ?? "");
  return match ? Number.parseFloat(match[1]!) : 0;
};

beforeEach(() => {
  vi.useFakeTimers();
  mockReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("formatVoiceDuration", () => {
  it("格式化为 m:ss 并向下取整", () => {
    expect(formatVoiceDuration(0)).toBe("0:00");
    expect(formatVoiceDuration(12_300)).toBe("0:12");
    expect(formatVoiceDuration(72_000)).toBe("1:12");
    expect(formatVoiceDuration(600_000)).toBe("10:00");
  });
});

describe("VoiceRecorder 状态机", () => {
  it("recording 状态以 role=status 播报「正在录音」与时长", () => {
    render(<VoiceRecorder state="recording" elapsedMs={12_000} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("正在录音");
    expect(status.textContent).toContain("0:12");
  });

  it("时长数字使用 tabular-nums 等宽数字", () => {
    render(<VoiceRecorder state="recording" elapsedMs={3000} />);
    const status = screen.getByRole("status");
    expect(status.className).toContain("tabular-nums");
  });

  it("未提供 onCancel / onConfirm 回调时不渲染对应操作按钮", () => {
    render(<VoiceRecorder state="recording" />);
    expect(screen.queryByRole("button", { name: "取消录音" })).toBeNull();
    expect(screen.queryByRole("button", { name: "确认录音" })).toBeNull();
  });

  it("idle 状态播报待录音文案，取消与确认按钮均不可用", () => {
    const onCancel = vi.fn<() => void>();
    const onConfirm = vi.fn<() => void>();
    render(<VoiceRecorder state="idle" onCancel={onCancel} onConfirm={onConfirm} />);
    expect(screen.getByRole("status").textContent).toContain("待录音");
    expect(screen.getByRole("button", { name: "取消录音" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "确认录音" })).toHaveProperty("disabled", true);
  });

  it("recording 状态两个操作按钮可用并触发回调", () => {
    const onCancel = vi.fn<() => void>();
    const onConfirm = vi.fn<() => void>();
    render(<VoiceRecorder state="recording" onCancel={onCancel} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: "取消录音" }));
    fireEvent.click(screen.getByRole("button", { name: "确认录音" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("error 状态：role=alert 呈现错误文案，确认不可用、取消可用", () => {
    const onCancel = vi.fn<() => void>();
    const onConfirm = vi.fn<() => void>();
    render(
      <VoiceRecorder
        state="error"
        errorMessage="麦克风被占用"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("麦克风被占用");
    expect(screen.getByRole("button", { name: "确认录音" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "取消录音" })).toHaveProperty("disabled", false);
  });

  it("支持表单 error、disabled、required 与 readOnly 属性", () => {
    const onCancel = vi.fn<() => void>();
    const onConfirm = vi.fn<() => void>();
    const { container, rerender } = render(
      <VoiceRecorder
        state="recording"
        error="权限已被拒绝"
        required
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    const root = container.querySelector('[data-slot="voice-recorder"]');
    expect(root?.getAttribute("aria-invalid")).toBe("true");
    expect(root?.getAttribute("aria-required")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("权限已被拒绝");

    rerender(
      <VoiceRecorder
        state="recording"
        disabled
        readOnly
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    expect(root?.getAttribute("aria-disabled")).toBe("true");
    expect(root?.getAttribute("aria-readonly")).toBe("true");
    expect(screen.getByRole("button", { name: "取消录音" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "确认录音" })).toHaveProperty("disabled", true);
  });

  it("支持非受控 defaultState 与 onStateChange 回调", () => {
    const onStateChange = vi.fn<(next: string) => void>();
    const onConfirm = vi.fn<() => void>();
    render(
      <VoiceRecorder
        defaultState="recording"
        elapsedMs={5000}
        onStateChange={onStateChange}
        onConfirm={onConfirm}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("0:05");
    fireEvent.click(screen.getByRole("button", { name: "确认录音" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onStateChange).toHaveBeenCalledWith("idle");
    expect(screen.getByRole("status").textContent).toContain("待录音");
  });

  it("支持 labels 与 formatDuration 覆盖并透传 className / style", () => {
    const onCancel = vi.fn<() => void>();
    const onConfirm = vi.fn<() => void>();
    const { container } = render(
      <VoiceRecorder
        state="recording"
        elapsedMs={9000}
        formatDuration={(ms) => `${Math.floor(ms / 1000)}s`}
        labels={{
          recording: (duration) => `Recording ${duration}`,
          cancel: "Discard",
          confirm: "Send voice",
        }}
        onCancel={onCancel}
        onConfirm={onConfirm}
        className="custom-recorder"
        style={{ maxWidth: "420px" }}
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Recording 9s");
    expect(screen.getByRole("button", { name: "Discard" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Send voice" })).toBeTruthy();
    const root = container.querySelector<HTMLElement>('[data-slot="voice-recorder"]');
    expect(root?.className).toContain("custom-recorder");
    expect(root?.style.maxWidth).toBe("420px");
    expect(root?.hasAttribute("labels")).toBe(false);
    expect(root?.hasAttribute("barCount")).toBe(false);
  });

  it("error 状态根节点携带 data-state 供样式变红", () => {
    const { container } = render(<VoiceRecorder state="error" />);
    const root = container.querySelector('[data-slot="voice-recorder"]');
    expect(root?.getAttribute("data-state")).toBe("error");
  });

  it("未提供 elapsedMs 时内部计时器随 state 进入 recording 起走字", () => {
    render(<VoiceRecorder state="recording" />);
    expect(screen.getByRole("status").textContent).toContain("0:00");
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.getByRole("status").textContent).toContain("0:02");
  });

  it("组件自身从不请求麦克风权限", () => {
    const getUserMedia = vi.fn<() => Promise<MediaStream>>();
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });
    render(<VoiceRecorder state="recording" />);
    advanceFrames(5);
    expect(getUserMedia).not.toHaveBeenCalled();
  });
});

describe("VoiceRecorder 波形", () => {
  it("波形容器 aria-hidden，默认渲染 40 根竖条", () => {
    const { container } = render(<VoiceRecorder state="recording" />);
    const waveform = container.querySelector('[data-slot="voice-recorder-waveform"]');
    expect(waveform?.getAttribute("aria-hidden")).toBe("true");
    expect(readBars(container)).toHaveLength(40);
  });

  it("注入的 levels 经动画帧直写竖条 transform（不经 React 重新渲染）", () => {
    const levels = Array.from({ length: 40 }, () => 0).concat([0.9, 0.5, 0.2]);
    const { container } = render(<VoiceRecorder state="recording" levels={levels} />);
    advanceFrames(3);
    const bars = readBars(container);
    // 最新电平位于最右端：右数第 1/2/3 根对应 0.2/0.5/0.9
    expect(scaleOf(bars.at(-1))).toBeCloseTo(0.2, 1);
    expect(scaleOf(bars.at(-2))).toBeCloseTo(0.5, 1);
    expect(scaleOf(bars.at(-3))).toBeCloseTo(0.9, 1);
  });

  it("levels 数组更新后下一帧竖条跟随移动（流动窗口）", () => {
    const initial = Array.from({ length: 40 }, () => 0.1);
    const { container, rerender } = render(<VoiceRecorder state="recording" levels={initial} />);
    advanceFrames(2);
    const louder = Array.from({ length: 40 }, () => 0.1).concat([0.95]);
    rerender(<VoiceRecorder state="recording" levels={louder} />);
    advanceFrames(2);
    const lastBar = readBars(container).at(-1);
    expect(lastBar?.style.transform).toContain("scaleY(0.9");
  });

  it("无电平输入时竖条保持静默基线", () => {
    const { container } = render(<VoiceRecorder state="recording" />);
    advanceFrames(3);
    for (const bar of readBars(container)) {
      const match = /scaleY\(([\d.]+)\)/.exec(bar.style.transform);
      expect(Number.parseFloat(match?.[1] ?? "1")).toBeLessThanOrEqual(0.2);
    }
  });

  it("prefers-reduced-motion 下降级为静态电平柱：所有竖条等高", () => {
    mockReducedMotion(true);
    const levels = Array.from({ length: 40 }, (_, i) => i / 40);
    const { container } = render(<VoiceRecorder state="recording" levels={levels} />);
    advanceFrames(3);
    const transforms = new Set(readBars(container).map((bar) => bar.style.transform));
    expect(transforms.size).toBe(1);
  });
});
