/**
 * IconStack 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { IconStack } from "../../index.js";

afterEach(cleanup);

describe("IconStack", () => {
  it("渲染三层等距层片，装饰性 SVG 对辅助技术隐藏", () => {
    const { container } = render(<IconStack aria-hidden="true" />);

    const svg = container.querySelector('[data-slot="icon-stack"] > svg');
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll('[data-slot="icon-stack-layer"]').length).toBe(6);
  });

  it("children 进入禁止指针事件的投影内容槽；无 children 时不渲染内容槽", () => {
    const { container, rerender } = render(<IconStack />);
    expect(container.querySelector('[data-slot="icon-stack-content"]')).toBeNull();

    rerender(
      <IconStack>
        <svg data-testid="glyph" />
      </IconStack>,
    );
    const content = container.querySelector('[data-slot="icon-stack-content"]');
    expect(content).not.toBeNull();
    expect(content?.className).toContain("pointer-events-none");
    expect(content?.querySelector('[data-testid="glyph"]')).not.toBeNull();
  });

  it("size 与 tone 变体写入 data 属性并映射对应尺寸与色调类名", () => {
    const { container } = render(
      <div>
        <IconStack data-testid="sm" size="sm" />
        <IconStack data-testid="lg" size="lg" tone="success" />
        <IconStack data-testid="primary" tone="primary" />
      </div>,
    );

    const sm = container.querySelector('[data-testid="sm"]');
    expect(sm?.getAttribute("data-size")).toBe("sm");
    expect(sm?.getAttribute("data-tone")).toBe("neutral");
    expect(sm?.className).toContain("h-16");

    const lg = container.querySelector('[data-testid="lg"]');
    expect(lg?.getAttribute("data-size")).toBe("lg");
    expect(lg?.getAttribute("data-tone")).toBe("success");

    const primary = container.querySelector('[data-testid="primary"]');
    expect(primary?.className).toContain("text-primary");
    expect(primary?.className).not.toContain("text-foreground");
  });

  it("透传 className、style 与原生 div 属性，ref 直达根节点", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <IconStack ref={ref} className="h-12 w-11" style={{ opacity: 0.9 }} data-testid="custom" />,
    );

    const root = container.querySelector('[data-testid="custom"]');
    expect(ref.current).toBe(root);
    // 消费方的类名应覆盖默认尺寸（h-20 被合并移除）
    expect(root?.className).toContain("h-12");
    expect(root?.className).not.toContain("h-20");
    expect((root as HTMLElement).style.opacity).toBe("0.9");
  });
});
