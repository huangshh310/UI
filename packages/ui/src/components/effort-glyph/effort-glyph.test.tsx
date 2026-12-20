/**
 * EffortGlyph 的行为规约。
 *
 * 注意：主入口 packages/ui/src/index.ts 属共享文件，由集成方统一登记；
 * 本测试从组件目录出口（即 @matt-ui/ui/effort-glyph 子路径的公开入口）引入。
 * 只覆盖组件自己做出的行为决定；样式细节由展示站端到端测试覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EffortGlyph } from "../../index.js";

afterEach(cleanup);

/** 渲染当前档位名（aria-label 或 labels.level 覆盖） */
describe("EffortGlyph 可访问名称", () => {
  it("默认渲染语义化档位名称", () => {
    render(<EffortGlyph level="high" />);
    expect(screen.getByRole("img", { name: "推理强度 high" })).toBeTruthy();
  });

  it("aria-label 覆盖单个实例名称，labels.level 覆盖默认名称模板", () => {
    render(
      <>
        <EffortGlyph level="medium" aria-label="深度思考" />
        <EffortGlyph level="low" fast labels={{ level: (level) => `Effort: ${level}` }} />
      </>,
    );
    expect(screen.getByRole("img", { name: "深度思考" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Effort: low" })).toBeTruthy();
  });
});

describe("EffortGlyph 档位条", () => {
  it("off/none 渲染全部未填充条（零点亮）", () => {
    for (const level of ["off", "none"] as const) {
      const { container, unmount } = render(<EffortGlyph level={level} />);
      expect(container.querySelectorAll('rect[opacity="1"]').length).toBe(0);
      expect(container.querySelectorAll('rect[opacity="0.4"]').length).toBe(4);
      unmount();
    }
  });

  it("low/medium/high 按 1/2/3 点亮条", () => {
    const cases = { low: 1, medium: 2, high: 3 } as const;
    for (const [level, expected] of Object.entries(cases)) {
      const { container, unmount } = render(<EffortGlyph level={level as keyof typeof cases} />);
      expect(container.querySelectorAll('rect[opacity="1"]').length).toBe(expected);
      unmount();
    }
  });

  it("ultra/max/xhigh 与未识别档位视为超出标尺的具名档：全部点亮", () => {
    const { container, unmount } = render(<EffortGlyph level="ultra" />);
    expect(container.querySelectorAll('rect[opacity="1"]').length).toBe(4);
    unmount();

    const custom = render(<EffortGlyph level="ultracode" />);
    expect(custom.container.querySelectorAll('rect[opacity="1"]').length).toBe(4);
  });

  it("count 决定总条数并夹取到 2–7", () => {
    const { container: five } = render(<EffortGlyph level="low" count={5} />);
    expect(five.querySelectorAll("rect").length).toBe(5);

    const { container: over } = render(<EffortGlyph level="low" count={10} />);
    expect(over.querySelectorAll("rect").length).toBe(7);

    const { container: under } = render(<EffortGlyph level="low" count={1} />);
    expect(under.querySelectorAll("rect").length).toBe(2);
  });

  it("点亮条数量不超过 count（高水位截断）", () => {
    const { container } = render(<EffortGlyph level="high" count={2} />);
    expect(container.querySelectorAll('rect[opacity="1"]').length).toBe(2);
  });

  it("竖条按整像素步进递增且宽度为 2px（1x 屏锐利）", () => {
    const { container } = render(<EffortGlyph level="medium" count={4} size="sm" />);
    const heights = [...container.querySelectorAll("rect")].map((rect) =>
      Number(rect.getAttribute("height")),
    );
    // 高度严格递增
    for (let index = 1; index < heights.length; index += 1) {
      expect(heights[index]!).toBeGreaterThan(heights[index - 1]!);
    }
    // 每个高度都是整像素
    for (const height of heights) {
      expect(Number.isInteger(height)).toBe(true);
    }
    // 条宽 2px、间距步进 4px
    const first = container.querySelector("rect");
    expect(first?.getAttribute("width")).toBe("2");
    const xs = [...container.querySelectorAll("rect")].map((rect) =>
      Number(rect.getAttribute("x")),
    );
    expect(xs[1]! - xs[0]!).toBe(4);
  });
});

describe("EffortGlyph fast 模式", () => {
  it("fast 用闪电图标替代竖条", () => {
    const { container } = render(<EffortGlyph level="high" fast />);
    expect(container.querySelectorAll("rect").length).toBe(0);
    expect(container.querySelector("svg path")).not.toBeNull();
  });

  it("fast + level=ultra 渲染浅色重影（两个闪电路径）", () => {
    const { container } = render(<EffortGlyph level="ultra" fast />);
    expect(container.querySelectorAll("svg path").length).toBe(2);
  });

  it("fast + 非 ultra 档位只渲染单个闪电", () => {
    const { container } = render(<EffortGlyph level="high" fast />);
    expect(container.querySelectorAll("svg path").length).toBe(1);
  });
});

describe("EffortGlyph 尺寸与着色", () => {
  it("size 决定 SVG 高度阶梯（xs 12 / sm 14 / md 18）", () => {
    const heights = { xs: "12", sm: "14", md: "18" } as const;
    for (const [size, height] of Object.entries(heights)) {
      const { container, unmount } = render(
        <EffortGlyph level="low" size={size as keyof typeof heights} />,
      );
      expect(container.querySelector("svg")?.getAttribute("height")).toBe(height);
      unmount();
    }
  });

  it("tone 控制着色语义：默认跟随当前文字色，signal 用信号色", () => {
    const { container } = render(<EffortGlyph level="low" tone="signal" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("text-signal");
  });

  it("透传 className", () => {
    const { container } = render(<EffortGlyph level="low" className="size-4" />);
    expect(container.querySelector("svg")?.getAttribute("class")).toContain("size-4");
  });
});
