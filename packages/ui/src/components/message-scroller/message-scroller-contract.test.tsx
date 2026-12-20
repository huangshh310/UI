import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MessageScroller, MessageScrollerButton } from "../../index.js";

afterEach(cleanup);

const mockScrollMetrics = (
  el: HTMLElement,
  metrics: { scrollTop: number; scrollHeight: number; clientHeight: number },
) => {
  Object.defineProperty(el, "scrollTop", {
    value: metrics.scrollTop,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(el, "scrollHeight", { value: metrics.scrollHeight, configurable: true });
  Object.defineProperty(el, "clientHeight", { value: metrics.clientHeight, configurable: true });
};

describe("MessageScroller 契约与状态", () => {
  it("自定义 Props 不会透传到根节点 DOM，且支持 labels 覆盖、onAtBottomChange 与按钮 loading/disabled", () => {
    const onAtBottomChange = vi.fn<(atBottom: boolean) => void>();
    const { container, rerender } = render(
      <MessageScroller
        style={{ height: 320 }}
        initialPosition="top"
        bottomThreshold={32}
        topThreshold={40}
        hasMore={false}
        loadingEarlier
        unreadCount={120}
        turnSelector="[data-turn]"
        onAtBottomChange={onAtBottomChange}
        labels={{ scrollToBottom: "Jump to latest", unreadBadge: (n) => `${n} new` }}
      >
        <div>消息体</div>
        <MessageScrollerButton loading />
      </MessageScroller>,
    );

    const root = container.querySelector('[data-slot="message-scroller"]') as HTMLElement;
    expect(root.hasAttribute("initialposition")).toBe(false);
    expect(root.hasAttribute("hasmore")).toBe(false);
    expect(root.hasAttribute("unreadcount")).toBe(false);

    const viewport = container.querySelector(
      '[data-slot="message-scroller-viewport"]',
    ) as HTMLElement;
    expect(viewport.getAttribute("aria-busy")).toBe("true");

    const btn = screen.getByRole("button", { name: /Jump to latest/ });
    expect(btn.textContent).toContain("120 new");
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");

    mockScrollMetrics(viewport, { scrollTop: 680, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    expect(onAtBottomChange).toHaveBeenCalledWith(true);

    rerender(
      <MessageScroller style={{ height: 320 }} unreadCount={5}>
        <div>消息体</div>
        <MessageScrollerButton disabled labels={{ scrollToBottom: "回到最新" }} />
      </MessageScroller>,
    );
    const disabledBtn = screen.getByRole("button", { name: /回到最新/ });
    expect((disabledBtn as HTMLButtonElement).disabled).toBe(true);
  });
});
