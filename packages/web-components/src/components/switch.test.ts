/**
 * MattSwitch 的 SSR-first 行为规约。
 * 公开契约：host 内的原生 button 是服务端可渲染结构，升级时必须被接管而不是替换。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattSwitch } from "../index.js";

void MattSwitch;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-switch", () => {
  it("接管 light DOM 中的原生 switch button，点击后同步 checked 并派发状态", () => {
    const element = document.createElement("matt-switch");
    element.setAttribute("label", "自动保存");
    element.innerHTML = '<button type="button" role="switch" aria-checked="false"></button>';
    document.body.append(element);
    const control = element.querySelector("button");
    const serverControl = control;

    expect(element.shadowRoot).toBeNull();
    expect(control).toBe(serverControl);
    expect(control?.getAttribute("aria-label")).toBe("自动保存");

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    control?.click();
    expect(element.hasAttribute("checked")).toBe(true);
    expect(control?.getAttribute("aria-checked")).toBe("true");
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ checked: boolean }>;
    expect(event.detail.checked).toBe(true);
  });

  it("客户端直写空 host 时补全可访问的 switch button", () => {
    const element = document.createElement("matt-switch");
    document.body.append(element);
    const control = element.querySelector("button");
    expect(control?.getAttribute("role")).toBe("switch");
    expect(control?.getAttribute("aria-label")).toBe("开关");
  });
});
