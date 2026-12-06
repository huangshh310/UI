/** MattToggle 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattToggle } from "../index.js";

void MattToggle;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-toggle", () => {
  it("接管 light DOM 原生 button，点击后同步 pressed 与 aria-pressed", () => {
    const element = document.createElement("matt-toggle");
    element.innerHTML = '<button type="button">固定</button>';
    document.body.append(element);
    const button = element.querySelector("button");

    expect(element.shadowRoot).toBeNull();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    button?.click();

    expect(element.hasAttribute("pressed")).toBe(true);
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ pressed: boolean }>;
    expect(event.detail.pressed).toBe(true);
  });

  it("客户端直写文本时补全 button 且不丢失文本", () => {
    const element = document.createElement("matt-toggle");
    element.textContent = "加粗";
    document.body.append(element);
    expect(element.querySelector("button")?.textContent).toBe("加粗");
  });
});
