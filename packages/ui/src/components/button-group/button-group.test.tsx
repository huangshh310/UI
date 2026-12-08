/**
 * ButtonGroup 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../../index.js";

afterEach(cleanup);

describe("ButtonGroup", () => {
  it("输出 role=group 并默认横向拼接", () => {
    const { container } = render(
      <ButtonGroup>
        <Button variant="outline">左</Button>
        <Button variant="outline">右</Button>
      </ButtonGroup>,
    );

    const group = container.querySelector('[data-slot="button-group"]');
    expect(group?.getAttribute("role")).toBe("group");
    expect(group?.getAttribute("data-orientation")).toBe("horizontal");
    expect(group?.className).toContain("rounded-l-none");
  });

  it("纵向拼接剥掉上下内侧圆角与顶边框", () => {
    const { container } = render(
      <ButtonGroup orientation="vertical">
        <Button variant="outline">上</Button>
        <Button variant="outline">下</Button>
      </ButtonGroup>,
    );

    const group = container.querySelector('[data-slot="button-group"]');
    expect(group?.getAttribute("data-orientation")).toBe("vertical");
    expect(group?.className).toContain("flex-col");
    expect(group?.className).toContain("rounded-t-none");
  });

  it("焦点子件抬升 z-index 避免焦点环被相邻边框裁切", () => {
    const { container } = render(
      <ButtonGroup>
        <Button variant="outline">键</Button>
      </ButtonGroup>,
    );

    const group = container.querySelector('[data-slot="button-group"]');
    expect(group?.className).toContain("focus-visible:z-10");
  });

  it("文本格渲染哑色边框单元并透传内容", () => {
    const { container } = render(
      <ButtonGroup>
        <ButtonGroupText>https://</ButtonGroupText>
        <input aria-label="域名" />
      </ButtonGroup>,
    );

    const text = container.querySelector('[data-slot="button-group-text"]');
    expect(text?.textContent).toBe("https://");
    expect(text?.className).toContain("bg-muted");
    expect(text?.className).toContain("border");
  });

  it("分隔线输出竖向细分隔并撑满组高", () => {
    const { container } = render(
      <ButtonGroup>
        <Button variant="outline">保存</Button>
        <ButtonGroupSeparator />
        <Button variant="outline">另存</Button>
      </ButtonGroup>,
    );

    const separator = container.querySelector('[data-slot="button-group-separator"]');
    expect(separator).not.toBeNull();
    expect(separator?.className).toContain("self-stretch");
  });

  it("透传 className 与 aria 属性", () => {
    const { container } = render(
      <ButtonGroup className="w-full" aria-label="文本对齐">
        <Button variant="outline">左对齐</Button>
      </ButtonGroup>,
    );

    const group = container.querySelector('[data-slot="button-group"]');
    expect(group?.className).toContain("w-full");
    expect(group?.getAttribute("aria-label")).toBe("文本对齐");
  });
});
