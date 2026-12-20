/**
 * TurnCelebration 的行为规约。
 *
 * 只覆盖组件自己做出的行为决定：
 * - useTurnCelebration 的一次性语义（新鲜度窗口、按 turnId 防重放、播放窗口结束）；
 * - 步骤状态由文本承载、庆祝动画装饰性 aria-hidden；
 * - 两种变体的渲染骨架、错峰延迟编排、粒子数量克制；
 * - prefers-reduced-motion 下跳过全部动画直接呈现完成态。
 */
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TurnCelebration, useTurnCelebration } from "../../index.js";

/** 各用例使用独立 turnId，避免模块级播放记录互相污染 */
let turnSeq = 0;
const nextTurnId = () => {
  turnSeq += 1;
  return `turn-test-${turnSeq}`;
};

const STEPS = [
  { id: "s1", label: "读取上下文" },
  { id: "s2", label: "改写实现" },
  { id: "s3", label: "运行测试" },
];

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

beforeEach(() => {
  vi.useFakeTimers();
  mockReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useTurnCelebration", () => {
  it("刚完成的回合（4 秒内）允许播放庆祝", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({ turnId: nextTurnId(), completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(result.current.shouldPlay).toBe(true);
  });

  it("超过 4 秒前完成的旧回合不播放", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({
        turnId: nextTurnId(),
        completedAt: Date.now() - 5000,
        durationMs: 3000,
      }),
    );
    expect(result.current.shouldPlay).toBe(false);
  });

  it("缺少完成时刻时不播放", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({ turnId: nextTurnId(), completedAt: undefined, durationMs: 3000 }),
    );
    expect(result.current.shouldPlay).toBe(false);
  });

  it("完成时刻在未来（时钟偏移）时不播放", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({
        turnId: nextTurnId(),
        completedAt: Date.now() + 1000,
        durationMs: 3000,
      }),
    );
    expect(result.current.shouldPlay).toBe(false);
  });

  it("播放窗口结束后 shouldPlay 归零", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({ turnId: nextTurnId(), completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(result.current.shouldPlay).toBe(true);
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(result.current.shouldPlay).toBe(false);
  });

  it("同一 turnId 重挂载不重播（一次性语义）", () => {
    const turnId = nextTurnId();
    const first = renderHook(() =>
      useTurnCelebration({ turnId, completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(first.result.current.shouldPlay).toBe(true);
    first.unmount();

    const second = renderHook(() =>
      useTurnCelebration({ turnId, completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(second.result.current.shouldPlay).toBe(false);
  });

  it("从未开始播放的回合（旧回合）重挂载也不消耗播放名额", () => {
    const turnId = nextTurnId();
    // 旧回合：不播放、不记录
    renderHook(() =>
      useTurnCelebration({ turnId, completedAt: Date.now() - 9000, durationMs: 3000 }),
    ).unmount();
    // 同一 id 若以新鲜时刻再次出现（理论上不会发生，但记录语义应按播放而非按挂载）
    const { result } = renderHook(() =>
      useTurnCelebration({ turnId, completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(result.current.shouldPlay).toBe(true);
  });

  it("markPlayed 可提前结束播放", () => {
    const { result } = renderHook(() =>
      useTurnCelebration({ turnId: nextTurnId(), completedAt: Date.now(), durationMs: 3000 }),
    );
    expect(result.current.shouldPlay).toBe(true);
    act(() => {
      result.current.markPlayed();
    });
    expect(result.current.shouldPlay).toBe(false);
  });
});

describe("TurnCelebration", () => {
  it("以列表语义渲染全部步骤文本，步骤状态由文本承载", () => {
    render(<TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={STEPS} />);
    const list = screen.getByRole("list");
    expect(list.getAttribute("data-slot")).toBe("turn-celebration-list");
    for (const step of STEPS) {
      expect(screen.getByText(step.label)).toBeTruthy();
    }
  });

  it("新鲜回合进入播放态：data-playing=true 且装饰层 aria-hidden", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={STEPS} />,
    );
    const root = container.querySelector('[data-slot="turn-celebration"]');
    expect(root?.getAttribute("data-playing")).toBe("true");
    const particles = container.querySelector('[data-slot="turn-celebration-particles"]');
    expect(particles?.getAttribute("aria-hidden")).toBe("true");
  });

  it("旧回合不播放：data-playing=false，无粒子装饰层", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now() - 8000} steps={STEPS} />,
    );
    const root = container.querySelector('[data-slot="turn-celebration"]');
    expect(root?.getAttribute("data-playing")).toBe("false");
    expect(container.querySelector('[data-slot="turn-celebration-particles"]')).toBeNull();
  });

  it("播放窗口结束后回到静态完成态", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={STEPS} />,
    );
    const root = container.querySelector('[data-slot="turn-celebration"]');
    expect(root?.getAttribute("data-playing")).toBe("true");
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(root?.getAttribute("data-playing")).toBe("false");
  });

  it("steps 变体：每个步骤渲染序号与完成勾选，勾选默认可见（完成态）", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} steps={STEPS} variant="steps" />,
    );
    expect(container.querySelectorAll('[data-slot="turn-celebration-number"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot="turn-celebration-check"]')).toHaveLength(3);
  });

  it("播放中的 steps 变体：各步骤动画延迟随序号递增（错峰点亮）", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={STEPS} />,
    );
    const badges = Array.from(
      container.querySelectorAll<HTMLElement>('[data-slot="turn-celebration-badge"]'),
    );
    const delays = badges.map((badge) => Number.parseFloat(badge.style.animationDelay || "0"));
    expect(delays[0]).toBeLessThan(delays[1]!);
    expect(delays[1]).toBeLessThan(delays[2]!);
  });

  it("余烬粒子数量克制：播放态下总数在 6 到 10 个之间", () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, label: `步骤 ${i}` }));
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={many} />,
    );
    const embers = container.querySelectorAll('[data-slot="turn-celebration-ember"]');
    expect(embers.length).toBeGreaterThanOrEqual(6);
    expect(embers.length).toBeLessThanOrEqual(10);
  });

  it("constellation 变体：渲染 svg 连线网络，节点数与步骤数一致", () => {
    const { container } = render(
      <TurnCelebration
        turnId={nextTurnId()}
        completedAt={Date.now()}
        steps={STEPS}
        variant="constellation"
      />,
    );
    expect(container.querySelector("svg")).toBeTruthy();
    expect(
      container.querySelectorAll('[data-slot="turn-celebration-edge"]').length,
    ).toBeGreaterThanOrEqual(STEPS.length);
    expect(container.querySelectorAll('[data-slot="turn-celebration-node"]')).toHaveLength(
      STEPS.length,
    );
  });

  it("constellation 变体静态态：网络作为完成态产物常驻，但没有星光与播放动画", () => {
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} steps={STEPS} variant="constellation" />,
    );
    // 非播放态：连线网络静态呈现（一次性的是描画过程，不是网络本身）
    expect(container.querySelector("svg")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="turn-celebration-sparkle"]')).toHaveLength(0);
    for (const step of STEPS) {
      expect(screen.getByText(step.label)).toBeTruthy();
    }
  });

  it("prefers-reduced-motion 下新鲜回合也跳过播放，直接呈现完成态", () => {
    mockReducedMotion(true);
    const { container } = render(
      <TurnCelebration turnId={nextTurnId()} completedAt={Date.now()} steps={STEPS} />,
    );
    const root = container.querySelector('[data-slot="turn-celebration"]');
    expect(root?.getAttribute("data-playing")).toBe("false");
    expect(container.querySelector('[data-slot="turn-celebration-particles"]')).toBeNull();
  });

  it("装饰粒子与连线对辅助技术不可见，步骤文本始终可读", () => {
    const { container } = render(
      <TurnCelebration
        turnId={nextTurnId()}
        completedAt={Date.now()}
        steps={STEPS}
        variant="constellation"
      />,
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("读取上下文")).toBeTruthy();
  });

  it("支持 labels 覆盖列表无障碍名称，且透传原生属性而不泄露自定义属性", () => {
    render(
      <TurnCelebration
        turnId={nextTurnId()}
        steps={STEPS}
        labels={{ stepsList: "Completed turn steps" }}
        className="custom-celebration"
        data-testid="celebration"
      />,
    );
    const root = screen.getByTestId("celebration");
    expect(root.className).toContain("custom-celebration");
    expect(root.hasAttribute("labels")).toBe(false);
    expect(screen.getByRole("list", { name: "Completed turn steps" })).toBeTruthy();
  });

  it("空步骤数组下两种变体均安全渲染不崩溃", () => {
    const { rerender } = render(
      <TurnCelebration turnId={nextTurnId()} steps={[]} variant="steps" />,
    );
    expect(screen.getByRole("list")).toBeTruthy();
    rerender(<TurnCelebration turnId={nextTurnId()} steps={[]} variant="constellation" />);
    expect(screen.queryByRole("list")).toBeNull();
  });
});
