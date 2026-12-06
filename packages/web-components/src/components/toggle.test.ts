/**
 * MattToggle 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattToggle } from "../index.js";

void MattToggle;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-toggle", () => {
  it("点击切换 pressed 属性、aria-pressed，并派发携带状态的 change 事件", () => {
    const element = document.createElement("matt-toggle");
    element.textContent = "加粗";
    document.body.append(element);
    const button = element.shadowRoot?.querySelector("button");
    expect(button?.getAttribute("aria-pressed")).toBe("false");

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    button?.click();

    expect(element.hasAttribute("pressed")).toBe(true);
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ pressed: boolean }>;
    expect(event.detail.pressed).toBe(true);
  });
});
