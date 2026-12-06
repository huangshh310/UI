/**
 * MattTextarea 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattTextarea } from "../index.js";

void MattTextarea;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-textarea", () => {
  it("同步 value 属性到内部多行输入框，输入时更新 value 并向外派发 input 事件", () => {
    const element = document.createElement("matt-textarea");
    element.setAttribute("value", "第一行");
    element.setAttribute("placeholder", "输入多行内容");
    document.body.append(element);
    const textarea = element.shadowRoot?.querySelector("textarea");
    expect(textarea?.value).toBe("第一行");

    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (textarea) {
      textarea.value = "第一行\n第二行";
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(element.getAttribute("value")).toBe("第一行\n第二行");
    expect(onInput).toHaveBeenCalledTimes(1);
  });
});
