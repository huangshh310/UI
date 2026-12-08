/**
 * Kbd 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Kbd, KbdGroup } from "../../index.js";

afterEach(cleanup);

describe("Kbd", () => {
  it("渲染语义 kbd 元素并透传内容", () => {
    const { container } = render(<Kbd>⌘K</Kbd>);

    const kbd = container.querySelector("kbd");
    expect(kbd).not.toBeNull();
    expect(kbd?.getAttribute("data-slot")).toBe("kbd");
    expect(kbd?.textContent).toBe("⌘K");
  });

  it("键帽样式消费语义 token 并约束内部图标尺寸", () => {
    const { container } = render(<Kbd>⌘</Kbd>);

    const kbd = container.querySelector("kbd");
    expect(kbd?.className).toContain("border-border");
    expect(kbd?.className).toContain("bg-muted");
    expect(kbd?.className).toContain("text-muted-foreground");
    expect(kbd?.className).toContain("size-3");
  });

  it("透传 className 与原生属性", () => {
    const { container } = render(<Kbd className="h-6" title="快捷键" />);

    const kbd = container.querySelector("kbd");
    expect(kbd?.className).toContain("h-6");
    expect(kbd?.getAttribute("title")).toBe("快捷键");
  });

  it("render 组合可把根节点渲染为其他元素", () => {
    const { container } = render(<Kbd render={<span data-testid="as-span" />}>K</Kbd>);

    const el = container.querySelector('[data-testid="as-span"]');
    expect(el?.tagName).toBe("SPAN");
    expect(el?.textContent).toBe("K");
  });
});

describe("KbdGroup", () => {
  it("把组合键的多个 Kbd 排成一组", () => {
    const { container } = render(
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );

    const group = container.querySelector('[data-slot="kbd-group"]');
    expect(group?.tagName).toBe("SPAN");
    expect(group?.className).toContain("gap-1");
    expect(group?.querySelectorAll("kbd")).toHaveLength(3);
  });
});
