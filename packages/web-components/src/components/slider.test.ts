/**
 * MattSlider 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattSlider } from "../index.js";

void MattSlider;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-slider", () => {
  it("保留原生 range 键盘语义，同步值并向外派发 input 事件", () => {
    const element = document.createElement("matt-slider");
    element.setAttribute("value", "30");
    element.setAttribute("min", "0");
    element.setAttribute("max", "100");
    element.setAttribute("label", "音量");
    document.body.append(element);
    const input = element.shadowRoot?.querySelector("input");
    expect(input?.type).toBe("range");
    expect(input?.value).toBe("30");
    expect(input?.getAttribute("aria-label")).toBe("音量");

    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (input) {
      input.value = "65";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(element.getAttribute("value")).toBe("65");
    expect(onInput).toHaveBeenCalledTimes(1);
  });
});
