/**
 * IconTile 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { IconTile } from "../../index.js";

afterEach(cleanup);

describe("IconTile", () => {
  it("默认渲染 outline/default 的 span 容器并透传 children", () => {
    const { container } = render(
      <IconTile>
        <svg data-testid="glyph" />
      </IconTile>,
    );

    const tile = container.querySelector('[data-slot="icon-tile"]');
    expect(tile?.tagName).toBe("SPAN");
    expect(tile?.getAttribute("data-variant")).toBe("outline");
    expect(tile?.getAttribute("data-size")).toBe("default");
    expect(tile?.querySelector('[data-testid="glyph"]')).not.toBeNull();
  });

  it("variant 与 size 变体写入 data 属性并映射对应类名", () => {
    const { container } = render(
      <div>
        <IconTile data-testid="soft" variant="soft" size="lg" />
        <IconTile data-testid="frame" variant="frame" radius="full" />
        <IconTile data-testid="solid" variant="solid" />
      </div>,
    );

    const soft = container.querySelector('[data-testid="soft"]');
    expect(soft?.getAttribute("data-variant")).toBe("soft");
    expect(soft?.getAttribute("data-size")).toBe("lg");
    expect(soft?.className).toContain("text-primary");

    const frame = container.querySelector('[data-testid="frame"]');
    expect(frame?.className).toContain("infinity");

    const solid = container.querySelector('[data-testid="solid"]');
    expect(solid?.className).toContain("bg-primary");
    expect(solid?.className).toContain("text-primary-foreground");
  });

  it("render 组合可把根节点渲染为链接", () => {
    const { container } = render(
      <IconTile render={<a href="/files" aria-label="文件" />}>
        <svg />
      </IconTile>,
    );

    const link = container.querySelector('[data-slot="icon-tile"]');
    expect(link?.tagName).toBe("A");
    expect(link?.getAttribute("href")).toBe("/files");
    expect(link?.getAttribute("aria-label")).toBe("文件");
  });

  it("透传 className 与原生属性", () => {
    const { container } = render(<IconTile data-testid="t" className="size-16" title="封面" />);
    const tile = container.querySelector('[data-testid="t"]');
    expect(tile?.className).toContain("size-16");
    expect(tile?.getAttribute("title")).toBe("封面");
  });
});
