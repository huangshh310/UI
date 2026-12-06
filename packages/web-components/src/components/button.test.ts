/**
 * MattButton 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattButton } from "../index.js";

void MattButton;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-button", () => {
  it("渲染 Shadow button，点击时转发 click，loading 时阻止重复激活并声明 aria-busy", () => {
    const element = document.createElement("matt-button");
    element.textContent = "保存";
    document.body.append(element);
    const button = element.shadowRoot?.querySelector("button");
    expect(button).toBeTruthy();

    const onClick = vi.fn<(event: Event) => void>();
    element.addEventListener("click", onClick);
    button?.click();
    expect(onClick).toHaveBeenCalledTimes(1);

    element.setAttribute("loading", "");
    button?.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button?.getAttribute("aria-busy")).toBe("true");
  });
});
