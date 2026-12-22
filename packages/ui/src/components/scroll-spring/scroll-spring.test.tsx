/**
 * ScrollSpring 的行为规约：流式跟随的速度弹簧语义、用户意图解绑/重新绑定、
 * 免重渲染热路径与 reduced-motion 贴底降级。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 * jsdom 无真实布局：scrollHeight/clientHeight 用 Object.defineProperty 打桩，
 * rAF 由 vitest fake timers 驱动。只覆盖组件自己做出的行为决定。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFollowSpring, ScrollSpring, stepFollowSpring } from "../../index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** 打桩滚动几何：jsdom 的 scrollHeight/clientHeight 恒为 0 */
const stubGeometry = (el: HTMLElement, scrollHeight: number, clientHeight: number) => {
  Object.defineProperty(el, "scrollHeight", { configurable: true, value: scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, value: clientHeight });
};

/**
 * 预打桩几何的滚动容器：在 ref 回调阶段就定义 scrollHeight/clientHeight，
 * 挂载 effect 的首次钉底才能读到非零几何（jsdom 无布局）。
 */
const PresizedScrollSpring = ({
  scrollHeight,
  clientHeight,
  active,
  children,
}: {
  scrollHeight: number;
  clientHeight: number;
  active?: boolean;
  children: React.ReactNode;
}) => (
  <ScrollSpring
    active={active}
    ref={(el) => {
      if (el) stubGeometry(el, scrollHeight, clientHeight);
    }}
  >
    {children}
  </ScrollSpring>
);

const viewportOf = () => document.querySelector('[data-slot="scroll-spring"]') as HTMLElement;

describe("stepFollowSpring 弹簧数学", () => {
  it("从静止追赶缺口并最终收敛贴底，永不越过目标", () => {
    const spring = createFollowSpring();
    let dist = 120;
    const positions: number[] = [];
    for (let i = 0; i < 400 && dist > 0.25; i++) {
      const { delta, dist: next } = stepFollowSpring(spring, dist, 1, 0);
      positions.push(delta);
      expect(delta).toBeLessThanOrEqual(dist + 1e-9);
      dist = next;
    }
    expect(dist).toBeLessThanOrEqual(0.25);
    expect(positions.length).toBeGreaterThan(5);
  });

  it("持续增长时保持尾随窗口：稳态下不贴到 0 也不无限拉大", () => {
    const spring = createFollowSpring();
    let dist = 30;
    // 模拟流式增长：每帧内容末端再长出 3px
    for (let i = 0; i < 240; i++) {
      const result = stepFollowSpring(spring, dist + 3, 1, 3);
      dist = result.dist;
    }
    expect(dist).toBeGreaterThan(1);
    expect(dist).toBeLessThan(64);
  });

  it("增长停止后弹簧闭合剩余缺口，速度衰减归零", () => {
    const spring = createFollowSpring();
    let dist = 40;
    for (let i = 0; i < 60; i++) {
      dist = stepFollowSpring(spring, dist + 2, 1, 2).dist;
    }
    // 流停了：growth EMA 逐步衰减，弹簧追上末端
    for (let i = 0; i < 400 && dist > 0.25; i++) {
      dist = stepFollowSpring(spring, dist, 1, 0).dist;
    }
    expect(dist).toBeLessThanOrEqual(0.25);
    expect(spring.velocity).toBeLessThan(0.5);
  });

  it("单帧追平距离被速度上限钳制（不会瞬移）", () => {
    const spring = createFollowSpring();
    const { delta } = stepFollowSpring(spring, 600, 1, 8);
    expect(delta).toBeLessThanOrEqual(18);
  });
});

describe("ScrollSpring 容器", () => {
  it("挂载后跟随状态下立即钉在底部（直写 scrollTop，无动画）", () => {
    render(
      <PresizedScrollSpring scrollHeight={1000} clientHeight={200}>
        <div>内容</div>
      </PresizedScrollSpring>,
    );
    expect(viewportOf().scrollTop).toBe(800);
  });

  it("纯滚动容器可键盘聚焦并带焦点环", () => {
    render(
      <ScrollSpring>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    expect(viewport.getAttribute("tabindex")).toBe("0");
    expect(viewport.className).toContain("focus-visible:outline-ring");
    expect(viewport.className).toContain("overflow-y-auto");
  });

  it("向上滚轮手势解绑跟随，data-following 变为 false", () => {
    render(
      <ScrollSpring>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    expect(viewport.getAttribute("data-following")).toBe("true");
    act(() => {
      viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -80, bubbles: true }));
    });
    expect(viewport.getAttribute("data-following")).toBe("false");
  });

  it("向上翻页/方向键同样解绑跟随", () => {
    render(
      <ScrollSpring>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    act(() => {
      viewport.dispatchEvent(new KeyboardEvent("keydown", { key: "PageUp", bubbles: true }));
    });
    expect(viewport.getAttribute("data-following")).toBe("false");
  });

  it("解绑后滚动回底部附近自动重新绑定，并经 onFollowingChange 回报翻转", () => {
    const onFollowingChange = vi.fn<(following: boolean) => void>();
    render(
      <ScrollSpring onFollowingChange={onFollowingChange}>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    stubGeometry(viewport, 1000, 200);
    act(() => {
      viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -80, bubbles: true }));
    });
    expect(viewport.getAttribute("data-following")).toBe("false");
    expect(onFollowingChange).toHaveBeenLastCalledWith(false);
    // 用户滚动到距底 10px（阈值内）→ 重新绑定
    act(() => {
      viewport.scrollTop = 790;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(viewport.getAttribute("data-following")).toBe("true");
    expect(onFollowingChange).toHaveBeenLastCalledWith(true);
  });

  it("解绑后远离底部的滚动不会重新绑定", () => {
    render(
      <ScrollSpring>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    stubGeometry(viewport, 1000, 200);
    act(() => {
      viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -80, bubbles: true }));
    });
    act(() => {
      viewport.scrollTop = 300;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(viewport.getAttribute("data-following")).toBe("false");
  });

  it("内容增长时热路径直写 scrollTop，不触发 React 重渲染", async () => {
    let renders = 0;
    const Probe = () => {
      // oxlint-disable-next-line react/globals -- 渲染计数正是本用例的断言对象
      renders += 1;
      return (
        <ScrollSpring>
          <div>流式内容</div>
        </ScrollSpring>
      );
    };
    render(<Probe />);
    const viewport = viewportOf();
    stubGeometry(viewport, 1000, 200);
    expect(renders).toBe(1);

    // 内容长高 300px：弹簧启动，若干帧后 scrollTop 被逐步推高
    act(() => {
      stubGeometry(viewport, 1300, 200);
      viewport.dispatchEvent(new Event("scroll"));
    });
    const before = viewport.scrollTop;
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(viewport.scrollTop).toBeGreaterThan(before);
    expect(renders).toBe(1);
    // 长时间推进后收敛贴底
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(viewport.scrollTop).toBe(1100);
  });

  it("active=false 时不跟随内容增长", () => {
    render(
      <ScrollSpring active={false}>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    stubGeometry(viewport, 1000, 200);
    act(() => {
      viewport.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(1000);
    });
    expect(viewport.scrollTop).toBe(0);
    expect(viewport.getAttribute("data-following")).toBe("false");
  });

  it("prefers-reduced-motion 下增长直接贴底，无弹簧渐进", () => {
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
    render(
      <ScrollSpring>
        <div>内容</div>
      </ScrollSpring>,
    );
    const viewport = viewportOf();
    stubGeometry(viewport, 1000, 200);
    act(() => {
      viewport.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(1000);
    });
    expect(viewport.scrollTop).toBe(800);
  });

  it("透传 ref 与原生 div 属性", () => {
    let node: HTMLDivElement | null = null;
    render(
      <ScrollSpring
        ref={(el) => {
          node = el;
        }}
        data-testid="spring-probe"
        aria-label="消息列表"
      >
        <div>内容</div>
      </ScrollSpring>,
    );
    expect(node).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByTestId("spring-probe").getAttribute("aria-label")).toBe("消息列表");
  });

  it("拖拽滚动条向上离开底部：位置偏离写入账本即解绑跟随", () => {
    render(
      <PresizedScrollSpring scrollHeight={1000} clientHeight={200}>
        <div>内容</div>
      </PresizedScrollSpring>,
    );
    const viewport = viewportOf();
    expect(viewport.scrollTop).toBe(800);
    // 拖拽滚动条没有专属事件：scrollTop 出现在控制器没写过的位置（向上）即接管
    act(() => {
      viewport.scrollTop = 600;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(viewport.getAttribute("data-following")).toBe("false");
  });

  it("向下跳底（End 键语义）不是接管：正偏差不解绑跟随", () => {
    render(
      <PresizedScrollSpring scrollHeight={1000} clientHeight={200}>
        <div>内容</div>
      </PresizedScrollSpring>,
    );
    const viewport = viewportOf();
    // 内容长高后最大位置推到 1100，用户在弹簧写入前按 End 直接跳底
    act(() => {
      stubGeometry(viewport, 1300, 200);
      viewport.scrollTop = 1100;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(viewport.getAttribute("data-following")).toBe("true");
  });

  it("内容收缩时浏览器钳位到底部的回退不是接管：跟随保持", () => {
    render(
      <PresizedScrollSpring scrollHeight={1000} clientHeight={200}>
        <div>内容</div>
      </PresizedScrollSpring>,
    );
    const viewport = viewportOf();
    expect(viewport.scrollTop).toBe(800);
    // 内容收缩到 900：浏览器把 scrollTop 钳到新最大值 700，
    // 相对账本（800）是负偏差，但位置停在底部说明用户没有离开
    act(() => {
      stubGeometry(viewport, 900, 200);
      viewport.scrollTop = 700;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(viewport.getAttribute("data-following")).toBe("true");
  });
});
