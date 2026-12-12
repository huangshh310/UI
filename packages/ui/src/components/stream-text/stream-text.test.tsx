/**
 * StreamText 组件的行为规约：
 * 直出语义（非流式/减少动态/替换文本）、流式结束的立即吸附、
 * 逐词 token 化渲染与光标槽位。节奏与对齐本身由 stream-reveal 的纯函数测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StreamText } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** jsdom 没有 matchMedia：打桩成「不偏好减少动态」，揭示引擎才走动画路径 */
const stubFullMotion = () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  }));
};

describe("StreamText", () => {
  it("非流式状态直接渲染完整文本", () => {
    const { container } = render(<StreamText text="已经完成的回复全文" streaming={false} />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.textContent).toBe("已经完成的回复全文");
  });

  it("streaming 缺省按 true 处理并标记流式状态", () => {
    const { container } = render(<StreamText text="hello" />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.getAttribute("data-streaming")).toBe("true");
  });

  it("非流式时 data-streaming 为 false 且不渲染进行光标", () => {
    const { container } = render(<StreamText text="done" streaming={false} />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.getAttribute("data-streaming")).toBe("false");
    expect(container.querySelector('[data-slot="stream-text-cursor"]')).toBeNull();
  });

  it("showCursor 开启且流式中时渲染光标槽位", () => {
    const { container } = render(<StreamText text="hello" streaming showCursor />);
    expect(container.querySelector('[data-slot="stream-text-cursor"]')).not.toBeNull();
  });

  it("文本逐词 token 化：英文单词整体成 span 且空白被保留", () => {
    const { container } = render(<StreamText text="hello world" streaming={false} />);
    const words = container.querySelectorAll("[data-stream-word]");
    const joined = [...container.querySelector('[data-slot="stream-text"]')!.childNodes]
      .map((node) => node.textContent)
      .join("");
    expect(joined).toBe("hello world");
    expect(words.length).toBe(2);
    expect(words[0]?.textContent).toBe("hello");
    expect(words[1]?.textContent).toBe("world");
  });

  it("中文逐字 token 化", () => {
    const { container } = render(<StreamText text="正在生成" streaming={false} />);
    const words = container.querySelectorAll("[data-stream-word]");
    expect(words.length).toBe(4);
  });

  it("文本被整体替换时立即吸附到新文本而不保留旧词", () => {
    const { container, rerender } = render(<StreamText text="第一段" streaming />);
    rerender(<StreamText text="完全不同的第二段" streaming />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.textContent).toContain("完全不同的第二段");
    expect(root?.textContent).not.toContain("第一段");
  });

  it("支持自定义 className 与透传 span 属性", () => {
    const { container } = render(
      <StreamText text="x" streaming={false} className="custom-tone" aria-label="AI 回复" />,
    );
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.className).toContain("custom-tone");
    expect(root?.getAttribute("aria-label")).toBe("AI 回复");
  });

  it("突发降档：大块追加把未揭示积压推过阈值时标记 data-burst", () => {
    stubFullMotion();
    const { container, rerender } = render(<StreamText text="开头一小段" streaming />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.getAttribute("data-burst")).toBeNull();
    // 粘贴整段代码式的冲刷：一次追加远超 240 字符的积压阈值
    rerender(<StreamText text={`开头一小段${"很长的代码行 ".repeat(60)}`} streaming />);
    expect(root?.getAttribute("data-burst")).toBe("true");
  });

  it("常规小块追加不触发突发降档", () => {
    stubFullMotion();
    const { container, rerender } = render(<StreamText text="第一段" streaming />);
    rerender(<StreamText text="第一段再加几个词" streaming />);
    const root = container.querySelector('[data-slot="stream-text"]');
    expect(root?.getAttribute("data-burst")).toBeNull();
  });
});
