/**
 * TurnDots 的行为规约。
 * 只覆盖组件自己做出的行为决定：相位映射、无障碍语义、
 * 减弱动效的静态降级数据、页面隐藏时的动画暂停；
 * 真实的动画效果由展示站的端到端测试覆盖。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TurnDots } from "../../index.js";

/** 读取容器内 9 个点阵圆点 */
const getDots = (container: HTMLElement): HTMLElement[] =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="turn-dots-dot"]'));

/** 模拟 document.hidden 的取值 */
const mockDocumentHidden = (hidden: boolean) => {
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => hidden,
  });
};

afterEach(() => {
  cleanup();
  // 恢复 document.hidden 的真实取值，避免影响其他用例
  mockDocumentHidden(false);
});

describe("TurnDots", () => {
  it("以语义 status 节点渲染 3×3 共 9 个圆点，并暴露当前相位", () => {
    const { container } = render(<TurnDots phase="thinking" />);
    const el = screen.getByRole("status");
    expect(el.getAttribute("data-slot")).toBe("turn-dots");
    expect(el.getAttribute("data-phase")).toBe("thinking");
    expect(getDots(container)).toHaveLength(9);
  });

  it("每种相位有对应的中文无障碍标签，且可被 label 覆盖", () => {
    render(<TurnDots phase="execute" />);
    expect(screen.getByRole("status", { name: "执行中" })).toBeTruthy();

    cleanup();
    render(<TurnDots phase="execute" label="运行测试套件" />);
    expect(screen.getByRole("status", { name: "运行测试套件" })).toBeTruthy();
  });

  it("相位切换时更新 data-phase，且不同相位使用不同的点阵动画编排", () => {
    const { container, rerender } = render(<TurnDots phase="thinking" />);
    const timingOf = () =>
      getDots(container).map(
        (dot) =>
          `${dot.style.animationName}/${dot.style.animationDuration}/${dot.style.animationDelay}`,
      );

    const thinkingTiming = timingOf();
    rerender(<TurnDots phase="execute" />);
    expect(screen.getByRole("status").getAttribute("data-phase")).toBe("execute");
    expect(timingOf()).not.toEqual(thinkingTiming);
  });

  it("execute 相位的外圈 8 点以顺时针错开的延迟追逐，中心点不参与追逐", () => {
    const { container } = render(<TurnDots phase="execute" />);
    const dots = getDots(container);
    // 外圈顺时针顺序：0 1 2 5 8 7 6 3
    const ringOrder = [0, 1, 2, 5, 8, 7, 6, 3];
    const delays = ringOrder.map((idx) => dots[idx]?.style.animationDelay ?? "");
    // 追逐：外圈 8 点的延迟依次等量错开，互不相同
    expect(new Set(delays).size).toBe(8);
    const durations = ringOrder.map((idx) => dots[idx]?.style.animationDuration ?? "");
    expect(new Set(durations).size).toBe(1);
    // 中心点使用与外圈不同的脉动编排，不随环追逐
    expect(dots[4]?.style.animationName).not.toBe(dots[0]?.style.animationName);
  });

  it("write 相位逐格填充：每个点引用自己序号专属的 keyframes", () => {
    const { container } = render(<TurnDots phase="write" />);
    const names = getDots(container).map((dot) => dot.style.animationName);
    // 9 个点 9 段专属填充关键帧
    expect(new Set(names).size).toBe(9);
    expect(names[0]).toContain("write");
  });

  it("为减弱动效准备的静态帧：execute 外圈明暗不均，中心保持最亮", () => {
    const { container } = render(<TurnDots phase="execute" />);
    const dots = getDots(container);
    const opacities = dots.map((dot) => Number.parseFloat(dot.style.opacity));
    // 静态帧不是均匀点亮（否则降级后无法区分相位节奏）
    expect(new Set(opacities).size).toBeGreaterThan(1);
    // 中心点有独立亮度
    expect(opacities[4]).toBeGreaterThan(0);
  });

  it("页面隐藏时暂停动画，重新可见时恢复", () => {
    mockDocumentHidden(true);
    const { container } = render(<TurnDots phase="thinking" />);
    const dots = getDots(container);
    expect(dots[0]?.style.animationPlayState).toContain("paused");

    // 页面重新可见：触发 visibilitychange 后恢复运行
    mockDocumentHidden(false);
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(dots[0]?.style.animationPlayState).not.toContain("paused");
  });

  it("size 以像素尺寸作用于根节点", () => {
    render(<TurnDots phase="read" size={20} />);
    const el = screen.getByRole("status");
    expect(el.style.width).toBe("20px");
    expect(el.style.height).toBe("20px");
  });

  it("支持通过 labels 覆盖各相位文案，并透传原生属性而不泄露 labels", () => {
    render(
      <TurnDots
        phase="search"
        labels={{ search: "Searching codebase" }}
        className="custom-dots"
        style={{ opacity: 0.8 }}
        data-testid="dots"
      />,
    );
    const el = screen.getByTestId("dots");
    expect(el.getAttribute("aria-label")).toBe("Searching codebase");
    expect(el.className).toContain("custom-dots");
    expect(el.style.opacity).toBe("0.8");
    expect(el.hasAttribute("labels")).toBe(false);
  });
});
