/** MattSlider 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattSlider } from "../index.js";

void MattSlider;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-slider", () => {
  it("接管 light DOM 原生 range，输入时同步 value、事件与填充比例", () => {
    const element = document.createElement("matt-slider");
    element.setAttribute("label", "音量");
    element.innerHTML = '<input type="range" min="0" max="100" value="30" aria-label="音量">';
    document.body.append(element);
    const input = element.querySelector("input");

    expect(element.shadowRoot).toBeNull();
    expect(element.style.getPropertyValue("--matt-slider-percent")).toBe("30%");
    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (input) {
      input.value = "65";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    expect(element.getAttribute("value")).toBe("65");
    expect(element.style.getPropertyValue("--matt-slider-percent")).toBe("65%");
    expect(onInput).toHaveBeenCalledTimes(1);
  });
});
