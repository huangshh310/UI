/**
 * MattInput 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattInput } from "../index.js";

void MattInput;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-input", () => {
  it("同步 value 属性到内部输入框，输入时更新 value 并向外派发 input 事件", () => {
    const element = document.createElement("matt-input");
    element.setAttribute("value", "初始");
    element.setAttribute("placeholder", "输入内容");
    document.body.append(element);
    const input = element.shadowRoot?.querySelector("input");
    expect(input?.value).toBe("初始");

    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (input) {
      input.value = "更新";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(element.getAttribute("value")).toBe("更新");
    expect(onInput).toHaveBeenCalledTimes(1);
  });
});
