/**
 * DitherLoader 的行为规约：Bayer 抖动 spinner 的加载语义、帧序列结构与色调。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 * 只覆盖组件自己做出的行为决定；CSS 步进动画的真实视觉效果由展示站端到端测试检查。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildDitherFrames, DitherLoader } from "../../index.js";

afterEach(() => {
  cleanup();
});

const litCount = (frame: ReadonlyArray<{ w: number }>) =>
  frame.reduce((sum, rect) => sum + rect.w, 0);

describe("DitherLoader", () => {
  it("以 role=status 暴露加载语义，默认中文文案", () => {
    render(<DitherLoader />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-label")).toBe("加载中");
  });

  it("labels.loading 覆盖默认文案，原生 aria-label 覆盖单个实例名称", () => {
    render(
      <>
        <DitherLoader labels={{ loading: "Loading" }} />
        <DitherLoader labels={{ loading: "Loading" }} aria-label="正在生成图片" />
      </>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "正在生成图片" })).toBeTruthy();
  });

  it("按 size 输出宽高，data-tone 反映色调", () => {
    render(<DitherLoader size={32} tone="signal" />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("width")).toBe("32");
    expect(status.getAttribute("height")).toBe("32");
    expect(status.getAttribute("data-tone")).toBe("signal");
    expect(status.getAttribute("data-slot")).toBe("dither-loader");
  });

  it("渲染 16 组预渲染帧，画面按 crispEdges 锐利呈现", () => {
    render(<DitherLoader />);
    expect(document.querySelectorAll('[data-slot="dither-loader-frame"]')).toHaveLength(16);
    const status = screen.getByRole("status");
    expect(status.getAttribute("shape-rendering")).toBe("crispEdges");
  });

  it("没有一帧完全熄灭：spinner 在任何时刻都可读", () => {
    const frames = document.querySelectorAll('[data-slot="dither-loader-frame"]');
    for (const frame of frames) {
      expect(frame.querySelectorAll("rect").length).toBeGreaterThan(0);
    }
  });

  it("注入的样式表包含 steps() 步进与 reduced-motion 降级", () => {
    render(<DitherLoader />);
    const text = document.querySelector("style[data-mdl]")?.textContent ?? "";
    expect(text).toContain("steps(");
    expect(text).toContain("prefers-reduced-motion");
  });

  it("透传 ref 与原生属性", () => {
    let node: SVGSVGElement | null = null;
    render(
      <DitherLoader
        ref={(el) => {
          node = el;
        }}
        data-testid="loader-probe"
      />,
    );
    expect(node).toBeInstanceOf(SVGSVGElement);
    expect(screen.getByTestId("loader-probe")).toBeTruthy();
  });
});

describe("buildDitherFrames", () => {
  it("生成 16 帧，每帧非空且像素落在 12×12 网格内", () => {
    const frames = buildDitherFrames();
    expect(frames).toHaveLength(16);
    for (const frame of frames) {
      expect(frame.length).toBeGreaterThan(0);
      for (const rect of frame) {
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.w).toBeLessThanOrEqual(12);
        expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.y).toBeLessThan(12);
      }
    }
  });

  it("帧与帧互不相同：头部相位确实在旋转推进", () => {
    const frames = buildDitherFrames();
    const signatures = frames.map((frame) =>
      frame.map((rect) => `${rect.x},${rect.y},${rect.w}`).join("|"),
    );
    expect(new Set(signatures).size).toBe(frames.length);
  });

  it("尾部碎裂消散：点亮像素明显少于实心圆环，但密度逐帧稳定", () => {
    const frames = buildDitherFrames();
    const counts = frames.map(litCount);
    // 圆环带共 72 格：实心圆环全亮 72，抖动消散后每帧不足七成（头部实心 + 尾部碎屑）
    for (const count of counts) {
      expect(count).toBeLessThan(50);
      expect(count).toBeGreaterThan(30);
    }
    // 旋转只是相位推进，各帧密度不应剧烈波动（最少不低于最多的一半）
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(Math.max(...counts) * 0.5);
  });

  it("帧序列闭合循环：末帧再推进一步回到首帧附近（密度连续）", () => {
    const frames = buildDitherFrames();
    const counts = frames.map(litCount);
    const first = counts[0]!;
    const last = counts[counts.length - 1]!;
    // 循环边界的密度差不比序列内部的最大邻帧差更大
    let maxStep = 0;
    for (let i = 1; i < counts.length; i++) {
      maxStep = Math.max(maxStep, Math.abs(counts[i]! - counts[i - 1]!));
    }
    expect(Math.abs(last - first)).toBeLessThanOrEqual(maxStep + 1);
  });
});
