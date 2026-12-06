/**
 * TextareaAutosize 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TextareaAutosize, type TextareaAutosizeActions } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TextareaAutosize", () => {
  it("超过 maxRows 时钳制高度并恢复纵向滚动", async () => {
    render(
      <TextareaAutosize
        aria-label="长文本"
        maxRows={2}
        style={{
          fontSize: "10px",
          lineHeight: "10px",
          paddingTop: "5px",
          paddingBottom: "5px",
          borderWidth: "0px",
        }}
      />,
    );
    const textarea = screen.getByLabelText("长文本") as HTMLTextAreaElement;
    Object.defineProperty(textarea, "scrollHeight", { value: 96, configurable: true });

    await userEvent.type(textarea, "很多内容");

    expect(textarea.style.height).toBe("30px");
    expect(textarea.style.overflowY).toBe("auto");
  });

  it("宽度变化导致文本重新换行时通过 ResizeObserver 重算高度", async () => {
    const callbacks: ResizeObserverCallback[] = [];
    class FakeResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    render(<TextareaAutosize aria-label="自适应宽度" />);
    const textarea = screen.getByLabelText("自适应宽度") as HTMLTextAreaElement;
    Object.defineProperty(textarea, "scrollHeight", {
      value: 48,
      configurable: true,
      writable: true,
    });
    await userEvent.type(textarea, "初始内容");
    expect(textarea.style.height).toBe("48px");

    Object.defineProperty(textarea, "scrollHeight", { value: 132, configurable: true });
    act(() => callbacks[0]?.([], {} as ResizeObserver));

    expect(textarea.style.height).toBe("132px");
  });

  it("脚本直接改写 DOM value 后可通过 actionsRef.updateHeight 重算高度", () => {
    const actions = createRef<TextareaAutosizeActions>();
    render(<TextareaAutosize aria-label="缺陷报告" actionsRef={actions} />);
    const textarea = screen.getByLabelText("缺陷报告") as HTMLTextAreaElement;
    Object.defineProperty(textarea, "scrollHeight", { value: 72, configurable: true });

    textarea.value = "Steps to reproduce:\n1.\n2.";
    act(() => actions.current?.updateHeight());

    expect(textarea.style.height).toBe("72px");
  });

  it("输入后按内容 scrollHeight 更新高度并回调 onHeightChange", async () => {
    const onHeightChange = vi.fn<(height: number) => void>();
    render(<TextareaAutosize aria-label="留言" onHeightChange={onHeightChange} />);
    const textarea = screen.getByLabelText("留言") as HTMLTextAreaElement;
    Object.defineProperty(textarea, "scrollHeight", { value: 96, configurable: true });

    await userEvent.type(textarea, "一段会变高的内容");

    expect(textarea.style.height).toBe("96px");
    expect(onHeightChange).toHaveBeenLastCalledWith(96);
  });
});
