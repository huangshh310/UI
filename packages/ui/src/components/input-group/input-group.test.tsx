/**
 * InputGroup 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "../../index.js";

afterEach(cleanup);

describe("InputGroup", () => {
  it("外壳输出 role=group 并把焦点/错误契约写进类名", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupInput aria-label="搜索" />
      </InputGroup>,
    );

    const group = container.querySelector('[data-slot="input-group"]');
    expect(group?.getAttribute("role")).toBe("group");
    expect(group?.className).toContain(
      "has-[[data-slot=input-group-control]:focus-visible]:border-ring",
    );
    expect(group?.className).toContain("has-[[data-slot][aria-invalid=true]]:border-destructive");
  });

  it("控制件剥掉自身边框与焦点环，改由外壳统一呈现", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupInput aria-label="网址" />
      </InputGroup>,
    );

    const control = container.querySelector('[data-slot="input-group-control"]');
    expect(control?.tagName).toBe("INPUT");
    expect(control?.className).toContain("border-0");
    expect(control?.className).toContain("focus-visible:ring-0");
    expect(control?.className).toContain("flex-1");
  });

  it("textarea 控制件同样剥边并写入控制件槽位", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupTextarea aria-label="评论" />
      </InputGroup>,
    );

    const control = container.querySelector('[data-slot="input-group-control"]');
    expect(control?.tagName).toBe("TEXTAREA");
    expect(control?.className).toContain("resize-none");
  });

  it("点击附加区空白把焦点交还输入控件", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="域名" />
      </InputGroup>,
    );

    const addon = container.querySelector('[data-slot="input-group-addon"]') as HTMLElement;
    const input = container.querySelector("input") as HTMLInputElement;
    fireEvent.click(addon);
    expect(document.activeElement).toBe(input);
  });

  it("点击附加区内的按钮不抢占焦点转移", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupInput aria-label="搜索" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="清除">×</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    const button = container.querySelector("button") as HTMLButtonElement;
    fireEvent.click(button);
    const input = container.querySelector("input") as HTMLInputElement;
    expect(document.activeElement).not.toBe(input);
  });

  it("附加区写入 data-align，block 对齐时外壳转为纵向", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupAddon align="block-start">
          <InputGroupText>个人简介</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea aria-label="简介" />
      </InputGroup>,
    );

    const addon = container.querySelector('[data-slot="input-group-addon"]');
    expect(addon?.getAttribute("data-align")).toBe("block-start");
    const group = container.querySelector('[data-slot="input-group"]');
    expect(group?.className).toContain("has-[>[data-align=block-start]]:flex-col");
  });

  it("InputGroupButton 默认 type=button 防误提交，尺寸规格写入 data-size", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupInput aria-label="关键词" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>搜索</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    const button = container.querySelector("button");
    expect(button?.getAttribute("type")).toBe("button");
    expect(button?.getAttribute("data-size")).toBe("xs");
    expect(button?.className).toContain("h-6");
  });

  it("组内控件支持受控值：输入只经 onValueChange 回传", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <InputGroup>
        <InputGroupInput aria-label="关键词" value="ui" onValueChange={onValueChange} />
      </InputGroup>,
    );
    const input = screen.getByLabelText<HTMLInputElement>("关键词");

    await userEvent.type(input, "x");

    expect(onValueChange).toHaveBeenLastCalledWith("uix");
    expect(input.value).toBe("ui");
  });

  it("控件禁用、必填与错误属性原样透传，外壳与附加区按控件状态呈现", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="域名" disabled required aria-invalid />
      </InputGroup>,
    );
    const input = screen.getByLabelText<HTMLInputElement>("域名");
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    const group = container.querySelector('[data-slot="input-group"]');
    expect(group?.className).toContain(
      "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed",
    );
    const addon = container.querySelector('[data-slot="input-group-addon"]');
    expect(addon?.className).toContain(
      "group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-50",
    );
  });
});
