/**
 * TypewriterButton 的行为规约。
 *
 * 测试接缝：@matt-ui/ui 的公开入口。
 * 只覆盖逐字显示这件事本身的规则；视觉效果由展示站的端到端测试在真实浏览器中检查。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TypewriterButton } from "../../index.js";

/** 按钮里当前可见的文字 */
const visibleText = () => screen.getByTestId("typewriter-text").textContent;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TypewriterButton", () => {
  it("点击后从头开始逐字显示，每个字符间隔 charDuration", async () => {
    render(<TypewriterButton label="Deploy" charDuration={100} />);
    expect(visibleText()).toBe("Deploy");

    await userEvent.click(screen.getByRole("button"));
    expect(visibleText()).toBe("");

    act(() => vi.advanceTimersByTime(300));
    expect(visibleText()).toBe("Dep");
  });

  it("全部显示完后调用一次 onComplete", async () => {
    const onComplete = vi.fn<() => void>();
    render(<TypewriterButton label="Go" charDuration={50} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(500));

    expect(visibleText()).toBe("Go");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("打字过程中可访问名称始终是完整的文字", async () => {
    render(<TypewriterButton label="Deploy" charDuration={100} />);

    await userEvent.click(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(200));

    expect(screen.getByRole("button", { name: "Deploy" })).toBeTruthy();
  });

  it("autoStart 为真时挂载后立即开始打字", () => {
    render(<TypewriterButton label="Deploy" charDuration={100} autoStart />);

    act(() => vi.advanceTimersByTime(200));

    expect(visibleText()).toBe("De");
  });

  it("默认在每个非空白字符打出时通过 Web Audio 合成按键音，卸载时关闭音频上下文", async () => {
    const startOsc = vi.fn<() => void>();
    const close = vi.fn<() => Promise<void>>(() => Promise.resolve());
    const resume = vi.fn<() => Promise<void>>(() => Promise.resolve());
    class MockAudioContext {
      state = "running";
      currentTime = 0;
      sampleRate = 44100;
      destination = {};
      resume = resume;
      close = close;
      createBuffer = () => ({ getChannelData: () => new Float32Array(512) });
      createBufferSource = () => ({
        buffer: null,
        connect: vi.fn<() => void>(),
        start: startOsc,
        stop: vi.fn<() => void>(),
      });
      createBiquadFilter = () => ({
        type: "bandpass",
        frequency: { value: 0 },
        Q: { value: 0 },
        connect: vi.fn<() => void>(),
      });
      createGain = () => ({
        gain: {
          setValueAtTime: vi.fn<() => void>(),
          exponentialRampToValueAtTime: vi.fn<() => void>(),
        },
        connect: vi.fn<() => void>(),
      });
    }
    vi.stubGlobal("AudioContext", MockAudioContext);

    try {
      const { unmount } = render(<TypewriterButton label="A B" charDuration={50} />);

      await userEvent.click(screen.getByRole("button"));
      act(() => vi.advanceTimersByTime(250));

      // "A B" 中有 2 个非空白字符，空格不发声
      expect(startOsc).toHaveBeenCalledTimes(2);
      unmount();
      expect(close).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("sound 为假时不会创建 AudioContext 也不播放音效", async () => {
    const ctor = vi.fn<() => void>();
    vi.stubGlobal("AudioContext", function MockAudioContext() {
      ctor();
    } as unknown as typeof AudioContext);

    try {
      render(<TypewriterButton label="Go" charDuration={50} sound={false} />);

      await userEvent.click(screen.getByRole("button"));
      act(() => vi.advanceTimersByTime(200));

      expect(visibleText()).toBe("Go");
      expect(ctor).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("支持 variant、size、radius、prefix 与 cursorStyle，同时不改变可访问名称", () => {
    render(
      <TypewriterButton
        label="pnpm deploy"
        variant="terminal"
        size="sm"
        radius="default"
        prefix="$"
        cursorStyle="block"
        sound={false}
      />,
    );
    const button = screen.getByRole("button", { name: "pnpm deploy" });
    const prefixNode = button.querySelector('[data-slot="typewriter-prefix"]');

    expect(button.getAttribute("data-variant")).toBe("terminal");
    expect(button.getAttribute("data-size")).toBe("sm");
    expect(button.getAttribute("data-radius")).toBe("default");
    expect(prefixNode?.textContent).toBe("$");
    expect(prefixNode?.getAttribute("aria-hidden")).toBe("true");
  });

  it("loading 为真时展示加载指示器、支持 labels 覆盖并阻止点击触发", async () => {
    const onClick = vi.fn<() => void>();
    render(
      <TypewriterButton
        label="Deploy"
        loading
        labels={{ loading: "部署中" }}
        sound={false}
        onClick={onClick}
      />,
    );
    const button = screen.getByRole("button", { name: "Deploy (部署中)" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("data-loading")).toBe(true);
    expect(button.querySelector('[data-slot="typewriter-spinner"]')).toBeTruthy();

    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(visibleText()).toBe("Deploy");
  });

  it("disabled 为真时禁用按钮且透传 className / style 不泄漏自定义属性", async () => {
    const onClick = vi.fn<() => void>();
    render(
      <TypewriterButton
        label="Deploy"
        disabled
        sound={false}
        className="custom-btn"
        style={{ letterSpacing: "0.02em" }}
        onClick={onClick}
      />,
    );
    const button = screen.getByRole("button", { name: "Deploy" });
    expect(button).toHaveProperty("disabled", true);
    expect(button.className).toContain("custom-btn");
    expect(button.style.letterSpacing).toBe("0.02em");
    expect(button.hasAttribute("charDuration")).toBe(false);
    expect(button.hasAttribute("labels")).toBe(false);

    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
