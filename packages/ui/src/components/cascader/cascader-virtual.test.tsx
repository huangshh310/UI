/**
 * Cascader 虚拟化长列表的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Cascader, type CascaderNode } from "../../index.js";

// jsdom 没有布局引擎，滚动容器的 clientHeight 恒为 0，虚拟器的视口会塌空。
// TanStack 通过 clientWidth/clientHeight 读视口，给滚动容器一对固定值让窗口计算贴近真实浏览器。
const dimensionMocks: Array<() => void> = [];
beforeAll(() => {
  for (const [prop, value] of [
    ["clientWidth", 320],
    ["clientHeight", 240],
  ] as const) {
    const original = Object.getOwnPropertyDescriptor(Element.prototype, prop);
    Object.defineProperty(Element.prototype, prop, {
      configurable: true,
      get(this: Element) {
        if ((this as HTMLElement).dataset?.slot === "cascader-virtual-scroll") return value;
        return original?.get?.call(this) ?? 0;
      },
    });
    dimensionMocks.push(() => {
      if (original) Object.defineProperty(Element.prototype, prop, original);
    });
  }
});
afterAll(() => {
  for (const restore of dimensionMocks) restore();
});

afterEach(cleanup);

/** 1000 个叶子的扁平长列表 */
const LONG_LIST: CascaderNode[] = Array.from({ length: 1000 }, (_, i) => ({
  value: `item-${i}`,
  label: `第 ${i} 项`,
}));

describe("Cascader 虚拟化", () => {
  it("virtualized 长列表只渲染视口附近的行而不是全部", async () => {
    render(<Cascader label="属性" items={LONG_LIST} virtualized />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findByRole("option", { name: /第 0 项/ });

    const rendered = screen.queryAllByRole("option");
    // 1000 行绝不全渲染；jsdom 无布局，视口按 0 高计算也只留 overscan 窗口
    expect(rendered.length).toBeLessThan(100);
    expect(rendered.length).toBeGreaterThan(0);
  });

  it("非虚拟化对照组渲染全部行", async () => {
    render(<Cascader label="属性" items={LONG_LIST} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findByRole("option", { name: /第 0 项/ });
    expect(screen.queryAllByRole("option")).toHaveLength(1000);
  });

  it("虚拟化列表的行可以点击提交", async () => {
    const onValueChange = vi.fn<() => void>();
    render(<Cascader label="属性" items={LONG_LIST} virtualized onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /第 0 项/ }));
    expect(onValueChange).toHaveBeenCalledWith(
      "item-0",
      expect.objectContaining({ reason: "select" }),
    );
  });

  it("虚拟化列表搜索后命中行可见", async () => {
    render(<Cascader label="属性" items={LONG_LIST} virtualized searchScope="global" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const input = await screen.findByRole("combobox", { name: /搜索/ });
    await userEvent.type(input, "第 999 项");

    expect(await screen.findByRole("option", { name: /第 999 项/ })).toBeTruthy();
  });
});
