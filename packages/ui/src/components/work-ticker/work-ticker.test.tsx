/**
 * WorkTicker 的行为规约：单行状态 ticker 的滚动轮换、突发合并、
 * 减弱动效降级、无障碍播报与 WorkTickerElapsed 的免重渲染秒级走字。
 *
 * 测试接缝：@matt-ui/ui 的公开入口。
 * 只覆盖组件自己做出的行为决定；真实的滚动视觉效果由展示站的端到端测试检查。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WorkTicker, WorkTickerElapsed } from "../../index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const RowIcon = () => <svg data-testid="row-icon" />;

/** 模拟 prefers-reduced-motion: reduce 环境 */
const stubReducedMotion = () => {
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
};

describe("WorkTicker", () => {
  it("初始渲染直接展示当前状态，不产生滑出的旧行", () => {
    render(<WorkTicker item={{ id: "a", label: "读取文件中…" }} />);
    const rows = document.querySelectorAll('[data-slot="work-ticker-row"]');
    expect(rows).toHaveLength(1);
    expect(screen.getByTestId("work-ticker-visible").textContent).toContain("读取文件中…");
  });

  it("进行中的状态最短停留 850ms，提前到达的新状态先等待再轮换", () => {
    const { rerender } = render(
      <WorkTicker item={{ id: "a", label: "读取文件中…", live: true }} />,
    );
    rerender(<WorkTicker item={{ id: "b", label: "编辑 foo.ts", live: true }} />);

    // 850ms 内仍是旧状态
    act(() => vi.advanceTimersByTime(400));
    expect(screen.getByTestId("work-ticker-visible").textContent).toContain("读取文件中…");

    // 到达 850ms 后轮换到新状态
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId("work-ticker-visible").textContent).toContain("编辑 foo.ts");
  });

  it("非进行中状态不受最短停留约束，可立即轮换", () => {
    const { rerender } = render(<WorkTicker item={{ id: "a", label: "任务完成" }} />);
    rerender(<WorkTicker item={{ id: "b", label: "已归档" }} />);
    expect(screen.getByTestId("work-ticker-visible").textContent).toContain("已归档");
  });

  it("突发连续到达的状态合并：跳过中间状态直接展示最新", () => {
    const { rerender } = render(<WorkTicker item={{ id: "a", label: "状态A", live: true }} />);
    rerender(<WorkTicker item={{ id: "b", label: "状态B", live: true }} />);
    act(() => vi.advanceTimersByTime(300));
    rerender(<WorkTicker item={{ id: "c", label: "状态C", live: true }} />);

    act(() => vi.advanceTimersByTime(2000));
    const visible = screen.getByTestId("work-ticker-visible").textContent;
    expect(visible).toContain("状态C");
    // 中间状态从未成为可见的主行
    expect(visible).not.toContain("状态B");
  });

  it("轮换动画期间新旧两行同时存在于轨道中，动画结束后旧行移除", () => {
    const { rerender } = render(<WorkTicker item={{ id: "a", label: "状态A" }} />);
    rerender(<WorkTicker item={{ id: "b", label: "状态B" }} />);

    // 轮换已触发：轨道内同时存在旧行与新行
    const rowsDuring = document.querySelectorAll('[data-slot="work-ticker-row"]');
    expect(rowsDuring).toHaveLength(2);

    // 340ms 动画结束后旧行卸载，只留新行
    act(() => vi.advanceTimersByTime(400));
    const rowsAfter = document.querySelectorAll('[data-slot="work-ticker-row"]');
    expect(rowsAfter).toHaveLength(1);
    expect(rowsAfter[0]?.textContent).toContain("状态B");
  });

  it("相同内容的状态重复传入不触发轮换", () => {
    const { rerender } = render(
      <WorkTicker item={{ id: "a", label: "读取文件中…", live: true }} />,
    );
    rerender(<WorkTicker item={{ id: "a", label: "读取文件中…", live: true }} />);
    act(() => vi.advanceTimersByTime(2000));
    const rows = document.querySelectorAll('[data-slot="work-ticker-row"]');
    expect(rows).toHaveLength(1);
  });

  it("以 role=status 暴露当前状态文本，可视轨道对屏幕阅读器隐藏", () => {
    render(<WorkTicker item={{ id: "a", label: "运行测试中…", live: true }} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("运行测试中…");
    const track = document.querySelector('[data-slot="work-ticker-track"]');
    expect(track?.getAttribute("aria-hidden")).toBe("true");
  });

  it("live 状态行渲染扫光层，非 live 状态行不渲染", () => {
    const { rerender } = render(<WorkTicker item={{ id: "a", label: "进行中", live: true }} />);
    expect(document.querySelectorAll('[data-slot="work-ticker-shimmer"]').length).toBeGreaterThan(
      0,
    );

    rerender(<WorkTicker item={{ id: "b", label: "已完成" }} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(document.querySelectorAll('[data-slot="work-ticker-shimmer"]')).toHaveLength(0);
  });

  it("传入图标组件时每行渲染图标容器", () => {
    render(<WorkTicker item={{ id: "a", label: "读取文件中…", icon: RowIcon }} />);
    expect(screen.getAllByTestId("row-icon")).toHaveLength(1);
  });

  it("prefers-reduced-motion 时新状态立即替换且轨道中不存在旧行", () => {
    stubReducedMotion();
    const { rerender } = render(<WorkTicker item={{ id: "a", label: "状态A", live: true }} />);
    rerender(<WorkTicker item={{ id: "b", label: "状态B", live: true }} />);

    // 无等待直接替换
    expect(screen.getByTestId("work-ticker-visible").textContent).toContain("状态B");
    const rows = document.querySelectorAll('[data-slot="work-ticker-row"]');
    expect(rows).toHaveLength(1);
  });

  it("item 缺省时进入空态，支持 labels.empty 覆盖且透传 className / style", () => {
    const { container } = render(
      <WorkTicker
        labels={{ empty: "等待任务开始" }}
        className="custom-ticker"
        style={{ maxWidth: "300px" }}
      />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="work-ticker"]');
    expect(root?.hasAttribute("data-empty")).toBe(true);
    expect(root?.textContent).toBe("等待任务开始");
    expect(root?.className).toContain("custom-ticker");
    expect(root?.style.maxWidth).toBe("300px");
    expect(root?.hasAttribute("labels")).toBe(false);
    expect(root?.hasAttribute("showIcon")).toBe(false);
  });
});

describe("WorkTickerElapsed", () => {
  it("按秒级共享 tick 直接写 DOM 文本，不触发 React 重渲染", () => {
    const start = Date.now() - 65_000;
    let renders = 0;
    const Probe = () => {
      // oxlint-disable-next-line react/globals -- 渲染计数正是本用例的断言对象：走字不得触发重渲染
      renders += 1;
      return <WorkTickerElapsed since={start} />;
    };
    render(<Probe />);
    const node = screen.getByTestId("work-ticker-elapsed");
    expect(node.textContent).toBe("1m 05s");
    expect(renders).toBe(1);

    // 秒级 tick 直接改写 textContent，组件没有重渲染
    act(() => vi.advanceTimersByTime(2000));
    expect(node.textContent).toBe("1m 07s");
    expect(renders).toBe(1);
  });

  it("live=false 时不订阅秒级 tick，文本保持挂载时的值", () => {
    const start = Date.now() - 10_000;
    render(<WorkTickerElapsed since={start} live={false} />);
    const node = screen.getByTestId("work-ticker-elapsed");
    expect(node.textContent).toBe("10s");

    act(() => vi.advanceTimersByTime(3000));
    expect(node.textContent).toBe("10s");
  });

  it("不足一分钟只显示秒，超过一小时切换为时分秒格式", () => {
    const start = Date.now() - 42_000;
    const { rerender } = render(<WorkTickerElapsed since={start} live={false} />);
    expect(screen.getByTestId("work-ticker-elapsed").textContent).toBe("42s");

    rerender(
      <WorkTickerElapsed since={Date.now() - (3600_000 + 2 * 60_000 + 5_000)} live={false} />,
    );
    expect(screen.getByTestId("work-ticker-elapsed").textContent).toBe("1h 02m 05s");
  });

  it("多个实例共享同一个秒级 tick 源", () => {
    const start = Date.now() - 5_000;
    render(
      <>
        <WorkTickerElapsed since={start} />
        <WorkTickerElapsed since={start} />
      </>,
    );
    const nodes = screen.getAllByTestId("work-ticker-elapsed");
    act(() => vi.advanceTimersByTime(1000));
    for (const node of nodes) {
      expect(node.textContent).toBe("6s");
    }
  });

  it("卸载后不再接收 tick（无泄漏报错）", () => {
    const start = Date.now() - 5_000;
    const { unmount } = render(<WorkTickerElapsed since={start} />);
    unmount();
    // 剩下的订阅集合为空时 tick 源应停止，推进时间不抛错
    expect(() => act(() => vi.advanceTimersByTime(5000))).not.toThrow();
  });

  it("支持通过 formatValue 自定义耗时格式且不泄漏属性到 DOM", () => {
    const start = Date.now() - 12_000;
    render(
      <WorkTickerElapsed
        since={start}
        live={false}
        formatValue={(ms) => `已耗时 ${Math.floor(ms / 1000)} 秒`}
      />,
    );
    const node = screen.getByTestId("work-ticker-elapsed");
    expect(node.textContent).toBe("已耗时 12 秒");
    expect(node.hasAttribute("formatValue")).toBe(false);
  });
});
