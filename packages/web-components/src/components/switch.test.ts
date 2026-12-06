/**
 * MattSwitch 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattSwitch } from "../index.js";

void MattSwitch;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-switch", () => {
  it("以 switch 角色暴露状态，点击切换并派发自定义 change 事件", () => {
    const element = document.createElement("matt-switch");
    document.body.append(element);
    const control = element.shadowRoot?.querySelector("button");
    expect(control?.getAttribute("role")).toBe("switch");
    expect(control?.getAttribute("aria-checked")).toBe("false");

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    control?.click();
    expect(element.hasAttribute("checked")).toBe(true);
    expect(control?.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ checked: boolean }>;
    expect(event.detail.checked).toBe(true);
  });
});
