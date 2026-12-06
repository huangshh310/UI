/** MattInput 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattInput } from "../index.js";

void MattInput;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-input", () => {
  it("接管 light DOM 原生 input，输入时同步 host value attribute", () => {
    const element = document.createElement("matt-input");
    element.innerHTML = '<input type="email" placeholder="you@example.com" aria-label="邮箱">';
    document.body.append(element);
    const input = element.querySelector("input");

    expect(element.shadowRoot).toBeNull();
    expect(input?.type).toBe("email");
    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (input) {
      input.value = "devin@example.com";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    expect(element.getAttribute("value")).toBe("devin@example.com");
    expect(onInput).toHaveBeenCalledTimes(1);
  });

  it("host 属性会同步到客户端补全的原生 input", () => {
    const element = document.createElement("matt-input");
    element.setAttribute("value", "初始");
    element.setAttribute("placeholder", "输入内容");
    document.body.append(element);
    const input = element.querySelector("input");
    expect(input?.value).toBe("初始");
    expect(input?.placeholder).toBe("输入内容");
  });
});
