/**
 * PixelMascot 的行为规约：像素吉祥物的无障碍语义、情绪帧结构与眨眼相位错开。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 * 只覆盖组件自己做出的行为决定；CSS 关键帧的真实视觉效果由展示站端到端测试检查。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PixelMascot } from "../../index.js";

afterEach(() => {
  cleanup();
});

describe("PixelMascot", () => {
  it("以 role=img 暴露默认中文名称，并按情绪给出不同默认文案", () => {
    render(<PixelMascot mood="working" />);
    const mascot = screen.getByRole("img");
    expect(mascot.getAttribute("aria-label")).toBe("工作中的吉祥物");
  });

  it("label 覆盖默认可访问名称", () => {
    render(<PixelMascot mood="error" label="构建失败了" />);
    expect(screen.getByRole("img", { name: "构建失败了" })).toBeTruthy();
  });

  it("labels 按情绪覆盖默认可访问名称，未覆盖的情绪沿用默认", () => {
    const { rerender } = render(<PixelMascot mood="working" labels={{ working: "Busy mascot" }} />);
    expect(screen.getByRole("img", { name: "Busy mascot" })).toBeTruthy();
    rerender(<PixelMascot mood="idle" labels={{ working: "Busy mascot" }} />);
    expect(screen.getByRole("img", { name: "空闲的吉祥物" })).toBeTruthy();
  });

  it("data-mood 反映当前情绪，data-slot 标记组件", () => {
    render(<PixelMascot mood="happy" />);
    const mascot = screen.getByRole("img");
    expect(mascot.getAttribute("data-mood")).toBe("happy");
    expect(mascot.getAttribute("data-slot")).toBe("pixel-mascot");
  });

  it("按 size 输出宽高并保持 16×16 像素网格", () => {
    render(<PixelMascot size={48} />);
    const mascot = screen.getByRole("img");
    expect(mascot.getAttribute("width")).toBe("48");
    expect(mascot.getAttribute("height")).toBe("48");
    expect(mascot.getAttribute("viewBox")).toBe("0 0 16 16");
  });

  it("character 切换角色轮廓，默认渲染团子", () => {
    const { unmount } = render(<PixelMascot />);
    const blob = screen.getByRole("img");
    expect(blob.getAttribute("data-character")).toBe("blob");
    const blobRectCount = blob.querySelectorAll("rect").length;
    unmount();

    render(<PixelMascot character="cat" />);
    const cat = screen.getByRole("img");
    expect(cat.getAttribute("data-character")).toBe("cat");
    // 猫咪多出两层立耳，轮廓矩形数必然不同于团子
    expect(cat.querySelectorAll("rect").length).not.toBe(blobRectCount);
  });

  it("working 情绪同时渲染静息与张嘴两帧嘴型用于交替咀嚼", () => {
    render(<PixelMascot mood="working" />);
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-rest"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-talk"]')).not.toBeNull();
  });

  it("idle 情绪只渲染静息嘴型，不渲染张嘴帧", () => {
    render(<PixelMascot mood="idle" />);
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-rest"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-talk"]')).toBeNull();
  });

  it("happy 渲染大笑嘴型，error 渲染难过嘴型", () => {
    const { unmount } = render(<PixelMascot mood="happy" />);
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-happy"]')).not.toBeNull();
    unmount();
    render(<PixelMascot mood="error" />);
    expect(document.querySelector('[data-slot="pixel-mascot-mouth-error"]')).not.toBeNull();
  });

  it("idle 与 working 渲染闭眼层用于眨眼；happy 与 error 不渲染", () => {
    const { unmount } = render(<PixelMascot mood="idle" />);
    expect(document.querySelector('[data-slot="pixel-mascot-eyes-closed"]')).not.toBeNull();
    unmount();
    render(<PixelMascot mood="error" />);
    expect(document.querySelector('[data-slot="pixel-mascot-eyes-closed"]')).toBeNull();
  });

  it("并排实例的眨眼相位按实例错开，避免同步眨眼", () => {
    render(
      <>
        <PixelMascot />
        <PixelMascot />
      </>,
    );
    const openEyes = document.querySelectorAll('[data-slot="pixel-mascot-eyes-open"]');
    expect(openEyes).toHaveLength(2);
    const first = (openEyes[0] as HTMLElement).style.animationDelay;
    const second = (openEyes[1] as HTMLElement).style.animationDelay;
    expect(first).not.toBe("");
    // 相位是负延迟（眨眼循环从中途开始），且两个实例互不相同
    expect(first.startsWith("-")).toBe(true);
    expect(second.startsWith("-")).toBe(true);
    expect(first).not.toBe(second);
  });

  it("working 情绪的位移帧使用跳步，idle 使用浮动", () => {
    const { unmount } = render(<PixelMascot mood="working" />);
    expect(
      document.querySelector('[data-slot="pixel-mascot-motion"]')?.getAttribute("class"),
    ).toContain("mpm-hop");
    unmount();
    render(<PixelMascot mood="idle" />);
    expect(
      document.querySelector('[data-slot="pixel-mascot-motion"]')?.getAttribute("class"),
    ).toContain("mpm-bob");
  });

  it("透传 ref 与原生 svg 属性", () => {
    let node: SVGSVGElement | null = null;
    render(
      <PixelMascot
        ref={(el) => {
          node = el;
        }}
        data-testid="mascot-probe"
      />,
    );
    expect(node).toBeInstanceOf(SVGSVGElement);
    expect(screen.getByTestId("mascot-probe")).toBeTruthy();
  });

  it("注入的关键帧样式表包含步进动画与减弱动效降级", () => {
    render(<PixelMascot />);
    const text = document.querySelector("style[data-mpm]")?.textContent ?? "";
    expect(text).toContain("prefers-reduced-motion");
    expect(text).toContain("@keyframes");
    expect(text).toContain("step-end");
  });
});
