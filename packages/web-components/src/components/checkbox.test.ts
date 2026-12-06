/**
 * MattCheckbox 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCheckbox } from "../index.js";

void MattCheckbox;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-checkbox", () => {
  it("点击内部复选框切换 checked 属性并向外派发 change 事件", () => {
    const element = document.createElement("matt-checkbox");
    document.body.append(element);
    const input = element.shadowRoot?.querySelector("input");
    expect(input?.getAttribute("type")).toBe("checkbox");

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    input?.click();
    expect(element.hasAttribute("checked")).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
