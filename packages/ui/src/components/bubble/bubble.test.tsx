/**
 * Bubble 的行为规约：在公开入口上验证对齐继承、默认材质推断、7 种表面变体、
 * 尾标、边缘表情表态与快捷回复气泡按钮行为。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Bubble,
  BubbleChoice,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
  BubbleReaction,
  BubbleReactions,
} from "../../index.js";

afterEach(cleanup);

describe("Bubble", () => {
  it("默认按对齐方向自动推断 paper / signal 材质并透传 ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <div>
        <Bubble ref={ref} data-testid="incoming">
          <BubbleContent>你好，这是工作室来信</BubbleContent>
        </Bubble>
        <Bubble data-testid="outgoing" align="end" tail>
          <BubbleContent>收到，立刻处理</BubbleContent>
        </Bubble>
      </div>,
    );

    const incoming = container.querySelector('[data-testid="incoming"]');
    expect(ref.current).toBe(incoming);
    expect(incoming?.getAttribute("data-align")).toBe("start");
    expect(incoming?.getAttribute("data-variant")).toBe("paper");

    const outgoing = container.querySelector('[data-testid="outgoing"]');
    expect(outgoing?.getAttribute("data-align")).toBe("end");
    expect(outgoing?.getAttribute("data-variant")).toBe("signal");
    expect(outgoing?.getAttribute("data-tail")).toBe("true");
  });

  it("BubbleGroup 将对齐方向透传给子气泡并挂载群组圆角类名", () => {
    const { container } = render(
      <BubbleGroup align="end" data-testid="group">
        <Bubble>
          <BubbleContent>第一条连发</BubbleContent>
        </Bubble>
        <Bubble>
          <BubbleContent>第二条连发</BubbleContent>
        </Bubble>
      </BubbleGroup>,
    );

    const group = container.querySelector('[data-testid="group"]');
    expect(group?.getAttribute("data-align")).toBe("end");
    const bubbles = group?.querySelectorAll('[data-slot="bubble"]');
    expect(bubbles?.length).toBe(2);
    expect(bubbles?.[0]?.getAttribute("data-align")).toBe("end");
    expect(bubbles?.[1]?.getAttribute("data-variant")).toBe("signal");
  });

  it("支持 7 种表面变体并输出对应 data-variant 与样式契约", () => {
    const variants = [
      "signal",
      "paper",
      "glass",
      "tinted",
      "outlined",
      "destructive",
      "ghost",
    ] as const;

    const { container } = render(
      <div>
        {variants.map((variant) => (
          <Bubble key={variant} variant={variant} data-testid={`v-${variant}`}>
            <BubbleContent>{variant}</BubbleContent>
          </Bubble>
        ))}
      </div>,
    );

    for (const variant of variants) {
      const node = container.querySelector(`[data-testid="v-${variant}"]`);
      expect(node?.getAttribute("data-variant")).toBe(variant);
    }
    expect(
      container.querySelector('[data-testid="v-destructive"] [data-slot="bubble-content"]')
        ?.className,
    ).toContain("text-destructive");
    expect(
      container.querySelector('[data-testid="v-ghost"] [data-slot="bubble-content"]')?.className,
    ).toContain("bg-transparent");
  });

  it("BubbleReactions 与 BubbleReaction 支持切换激活态、计数显示与回调", () => {
    const onToggle = vi.fn<() => void>();
    const { getByRole } = render(
      <Bubble>
        <BubbleContent>这套配色很通透</BubbleContent>
        <BubbleMeta>11:28</BubbleMeta>
        <BubbleReactions>
          <BubbleReaction emoji="✨" count={3} active onClick={onToggle} />
          <BubbleReaction emoji="🔥" count={1} />
        </BubbleReactions>
      </Bubble>,
    );

    const activeBtn = getByRole("button", { name: /✨/ });
    expect(activeBtn.getAttribute("aria-pressed")).toBe("true");
    expect(activeBtn.textContent).toContain("3");

    fireEvent.click(activeBtn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("BubbleChoice 渲染为可聚焦快捷回复按钮并响应点击", () => {
    const onSelect = vi.fn<() => void>();
    const { getByRole } = render(<BubbleChoice onClick={onSelect}>切换到拍立得预览</BubbleChoice>);

    const btn = getByRole("button", { name: "切换到拍立得预览" });
    expect(btn.getAttribute("data-slot")).toBe("bubble-choice");
    fireEvent.click(btn);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
