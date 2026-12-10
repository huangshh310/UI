/**
 * MessageScroller 的行为规约：初始定位、贴底跟随、jump 按钮显隐、顶部加载更早与位置补偿、
 * 回合导航、reduced-motion 降级以及脱离 provider 的 hook 报错。
 * jsdom 没有真实滚动布局，滚动几何通过 Object.defineProperty 在视口元素上模拟。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { MessageScroller, MessageScrollerButton, useMessageScroller } from "../../index.js";
import type { MessageScrollerHandle } from "../../index.js";

afterEach(cleanup);

/** 已登记的 ResizeObserver 回调列表，测试可手动触发内容高度变化 */
const resizeCallbacks: ResizeObserverCallback[] = [];
class ResizeObserverMock {
  constructor(callback: ResizeObserverCallback) {
    resizeCallbacks.push(callback);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  resizeCallbacks.length = 0;
  vi.stubGlobal("ResizeObserver", ResizeObserverMock);
});

/** 模拟视口滚动几何（多处用例共用，集中定义避免逐处手写三个 defineProperty） */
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

/** 无捕获的探针组件：验证脱离 provider 时 hook 抛错 */
const ProviderlessProbe = () => {
  useMessageScroller();
  return null;
};

/** 记录最近一次渲染中 useMessageScroller 的返回值 */
let lastApi: MessageScrollerHandle | null = null;
const ApiProbe = () => {
  const api = useMessageScroller();
  useEffect(() => {
    lastApi = api;
  }, [api]);
  return null;
};

/** jsdom 布局全为 0，手动给元素安排相对视口的纵向位置 */
const mockRectTop = (el: Element, top: number) => {
  el.getBoundingClientRect = () =>
    ({ top, bottom: top + 40, left: 0, right: 0, width: 100, height: 40 }) as DOMRect;
};

/** 项目 lib 低于 es2024，手工装配可外部 resolve 的 Promise 门闩 */
const createGate = () => {
  let resolve: ((v: void) => void) | null = null;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve: () => resolve?.() };
};

const getViewport = () =>
  document.querySelector('[data-slot="message-scroller-viewport"]') as HTMLElement;

/** 给视口装上 scrollTo 间谍（jsdom 的 scrollTo 会抛 not implemented）并返回间谍 */
const spyScrollTo = (viewport: HTMLElement) => {
  const spy = vi.fn<(options?: ScrollToOptions) => void>();
  viewport.scrollTo = spy as HTMLElement["scrollTo"];
  return spy;
};

/** 就地更新 scrollTop（保持可写描述符） */
const setScrollTop = (el: HTMLElement, value: number) => {
  Object.defineProperty(el, "scrollTop", { value, writable: true, configurable: true });
};

/** 模拟一次内容高度变化：更新 scrollHeight 并触发全部 ResizeObserver 回调 */
const growContent = (viewport: HTMLElement, scrollHeight: number) => {
  Object.defineProperty(viewport, "scrollHeight", { value: scrollHeight, configurable: true });
  act(() => {
    for (const callback of resizeCallbacks) {
      callback([] as unknown as ResizeObserverEntry[], {} as ResizeObserver);
    }
  });
};

const renderLongThread = (props?: Record<string, unknown>) =>
  render(
    <MessageScroller style={{ height: 320 }} {...props}>
      <div>第一条消息</div>
      <div>第二条消息</div>
      <MessageScrollerButton />
    </MessageScroller>,
  );

/** header/footer 插槽测试用探针：读取 hook 状态渲染文本 */
const HeaderProbe = () => {
  const { isAtBottom, canScrollUp } = useMessageScroller();
  return (
    <div data-testid="header-probe">
      {isAtBottom ? "贴底" : "离底"}/{canScrollUp ? "可上滚" : "顶部"}
    </div>
  );
};

describe("MessageScroller 初始定位与跟随", () => {
  it("默认 initialPosition=bottom：内容增长时自动滚到底部", () => {
    renderLongThread();
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 0, scrollHeight: 1000, clientHeight: 320 });
    growContent(viewport, 1000);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1000, behavior: "auto" });
  });

  it('initialPosition="top" 时不主动滚到底部', () => {
    renderLongThread({ initialPosition: "top" });
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    growContent(viewport, 1000);
    const bottomCalls = scrollToSpy.mock.calls.filter(
      ([options]) => (options as ScrollToOptions)?.top === 1000,
    );
    expect(bottomCalls).toHaveLength(0);
  });

  it("贴底状态下内容增长自动跟随到底部；离开底部后不再跟随", () => {
    renderLongThread();
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 680, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport); // scrollHeight-clientHeight=680，恰好贴底
    scrollToSpy.mockClear();

    growContent(viewport, 1400);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1400, behavior: "auto" });

    // 用户上滚离开底部
    scrollToSpy.mockClear();
    setScrollTop(viewport, 200);
    fireEvent.scroll(viewport);
    growContent(viewport, 1800);
    expect(scrollToSpy).not.toHaveBeenCalled();
  });

  it("离开底部后再次贴底则恢复跟随", () => {
    renderLongThread();
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 200, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    setScrollTop(viewport, 680);
    fireEvent.scroll(viewport);
    scrollToSpy.mockClear();
    growContent(viewport, 1300);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1300, behavior: "auto" });
  });
});

describe("MessageScrollerButton jump 按钮", () => {
  it("贴底时按钮隐藏，离开底部后出现并带未读计数，点击平滑回底", async () => {
    const user = userEvent.setup();
    renderLongThread({ unreadCount: 3 });
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 680, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);

    const button = screen.getByRole("button", { name: /回到底部/ });
    expect(button.getAttribute("data-visible")).toBe("false");

    setScrollTop(viewport, 120);
    fireEvent.scroll(viewport);
    expect(button.getAttribute("data-visible")).toBe("true");
    expect(button.textContent).toContain("3");

    await user.click(button);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1000, behavior: "smooth" });
    // 点击后立即视为贴底意图，按钮恢复隐藏
    expect(button.getAttribute("data-visible")).toBe("false");
  });

  it("prefers-reduced-motion 时点击回底降级为 instant", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    }));
    renderLongThread();
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 120, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);

    await user.click(screen.getByRole("button", { name: /回到底部/ }));
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1000, behavior: "instant" });
    vi.unstubAllGlobals();
  });
});

describe("useMessageScroller", () => {
  it("在 provider 外调用抛出明确错误", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ProviderlessProbe />)).toThrowError(/MessageScroller/);
    spy.mockRestore();
  });

  it("暴露 isAtBottom/canScrollUp/scrollToBottom/scrollToTurn", () => {
    lastApi = null;
    const api = () => lastApi!;
    render(
      <MessageScroller style={{ height: 320 }}>
        <div data-turn>回合一</div>
        <div data-turn>回合二</div>
        <ApiProbe />
      </MessageScroller>,
    );
    const viewport = getViewport();
    const scrollToSpy = spyScrollTo(viewport);
    mockScrollMetrics(viewport, { scrollTop: 200, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);

    expect(lastApi).not.toBeNull();
    expect(api().isAtBottom).toBe(false);
    expect(api().canScrollUp).toBe(true);

    act(() => api().scrollToBottom());
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1000, behavior: "smooth" });

    scrollToSpy.mockClear();
    act(() => api().scrollToBottom({ smooth: false }));
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1000, behavior: "auto" });

    // 回底后 canScrollUp 仍为 true（上方仍有内容），isAtBottom 变 true
    setScrollTop(viewport, 680);
    fireEvent.scroll(viewport);
    expect(api().isAtBottom).toBe(true);
    expect(api().canScrollUp).toBe(true);

    // scrollToTurn 按 data-turn 元素跳跃：定位到下一个回合元素
    const turns = viewport.querySelectorAll("[data-turn]");
    // jsdom 布局全为 0，手动给两个回合元素安排相对视口的位置：上一个在上方、下一个在下方
    mockRectTop(turns[0]!, -100);
    mockRectTop(turns[1]!, 300);
    setScrollTop(viewport, 200);
    scrollToSpy.mockClear();
    act(() => api().scrollToTurn("next"));
    // scrollTop 200 + 回合二相对视口偏移 300 = 500
    expect(scrollToSpy).toHaveBeenCalledWith({ top: viewport.scrollTop + 300, behavior: "smooth" });
    scrollToSpy.mockClear();
    act(() => api().scrollToTurn("prev"));
    // 回退到上方回合：scrollTop 200 + (-100) = 100
    expect(scrollToSpy).toHaveBeenCalledWith({ top: viewport.scrollTop - 100, behavior: "smooth" });
  });
});

describe("MessageScroller 顶部加载更早", () => {
  it("滚动近顶触发 onLoadEarlier，完成后按 scrollHeight 差值补偿保持视觉位置", async () => {
    const gate = createGate();
    const onLoadEarlier = vi.fn<() => Promise<void>>(() => gate.promise);
    render(
      <MessageScroller style={{ height: 320 }} onLoadEarlier={onLoadEarlier} hasMore>
        <div>消息体</div>
        <MessageScrollerButton />
      </MessageScroller>,
    );
    const viewport = getViewport();
    mockScrollMetrics(viewport, { scrollTop: 30, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    expect(onLoadEarlier).toHaveBeenCalledTimes(1);

    // 加载期间重复滚动不再触发
    fireEvent.scroll(viewport);
    expect(onLoadEarlier).toHaveBeenCalledTimes(1);

    // 加载完成且顶部插入了 400px 高的历史内容：scrollHeight 1000→1400
    Object.defineProperty(viewport, "scrollHeight", { value: 1400, configurable: true });
    await act(async () => {
      gate.resolve();
    });
    // 视觉位置补偿：scrollTop 30 + (1400-1000) = 430
    expect(viewport.scrollTop).toBe(430);

    // 补偿完成后可以继续触发下一轮（hasMore 仍为 true）
    setScrollTop(viewport, 10);
    fireEvent.scroll(viewport);
    expect(onLoadEarlier).toHaveBeenCalledTimes(2);
  });

  it("hasMore=false 时不触发 onLoadEarlier", () => {
    const onLoadEarlier = vi.fn<() => Promise<void>>();
    render(
      <MessageScroller style={{ height: 320 }} onLoadEarlier={onLoadEarlier} hasMore={false}>
        <div>消息体</div>
      </MessageScroller>,
    );
    const viewport = getViewport();
    mockScrollMetrics(viewport, { scrollTop: 0, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    expect(onLoadEarlier).not.toHaveBeenCalled();
  });
});

describe("MessageScroller header/footer 插槽", () => {
  it("header 渲染在 viewport 之外且内部可使用 useMessageScroller", () => {
    render(
      <MessageScroller style={{ height: 320 }} header={<HeaderProbe />} footer={<div>尾部条</div>}>
        <div>消息体</div>
      </MessageScroller>,
    );
    const viewport = getViewport();
    // header/footer 不在滚动视口内部
    expect(viewport.contains(screen.getByTestId("header-probe"))).toBe(false);
    expect(viewport.contains(screen.getByText("尾部条"))).toBe(false);
    expect(screen.getByTestId("header-probe").textContent).toContain("贴底");

    // 滚动离开后 header 中的 hook 状态同步更新
    mockScrollMetrics(viewport, { scrollTop: 100, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    expect(screen.getByTestId("header-probe").textContent).toContain("离底");
    expect(screen.getByTestId("header-probe").textContent).toContain("可上滚");
  });
});

describe("MessageScroller 可访问性", () => {
  it("滚动容器可聚焦并带有焦点环样式类", () => {
    renderLongThread();
    const viewport = getViewport();
    expect(viewport.getAttribute("tabindex")).toBe("0");
    expect(viewport.className).toContain("focus-visible");
  });

  it("加载更早期间视口标记 aria-busy", async () => {
    const gate = createGate();
    const onLoadEarlier = () => gate.promise;
    render(
      <MessageScroller style={{ height: 320 }} onLoadEarlier={onLoadEarlier} hasMore>
        <div>消息体</div>
      </MessageScroller>,
    );
    const viewport = getViewport();
    mockScrollMetrics(viewport, { scrollTop: 10, scrollHeight: 1000, clientHeight: 320 });
    fireEvent.scroll(viewport);
    expect(viewport.getAttribute("aria-busy")).toBe("true");

    await act(async () => {
      gate.resolve();
    });
    expect(viewport.getAttribute("aria-busy")).toBe("false");
  });
});
