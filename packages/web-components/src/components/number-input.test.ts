/** MattNumberInput 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattNumberInput } from "../index.js";

void MattNumberInput;

afterEach(() => {
  document.body.innerHTML = "";
});

const queryParts = (element: HTMLElement) => ({
  dec: element.querySelector<HTMLButtonElement>("[data-decrement]")!,
  inc: element.querySelector<HTMLButtonElement>("[data-increment]")!,
  input: element.querySelector<HTMLInputElement>("input")!,
});

describe("matt-number-input", () => {
  it("接管 light DOM 原生步进结构，点击增减与方向键同步 value、边界禁用态与 change 事件", () => {
    const element = document.createElement("matt-number-input");
    element.setAttribute("value", "8");
    element.setAttribute("min", "6");
    element.setAttribute("max", "10");
    element.setAttribute("step", "2");
    element.setAttribute("label", "工作线程");
    element.innerHTML =
      '<button type="button" data-decrement aria-label="减少">−</button>' +
      '<input type="text" inputmode="decimal" value="8" aria-label="工作线程">' +
      '<button type="button" data-increment aria-label="增加">+</button>';
    document.body.append(element);

    const { dec, inc, input } = queryParts(element);
    expect(element.shadowRoot).toBeNull();
    expect(input.value).toBe("8");

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    inc.click();
    expect(element.getAttribute("value")).toBe("10");
    expect(input.value).toBe("10");
    expect(inc.disabled).toBe(true);
    const firstEvent = onChange.mock.calls[0]?.[0] as CustomEvent<{ value: number }> | undefined;
    expect(firstEvent?.detail.value).toBe(10);

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(element.getAttribute("value")).toBe("8");
    expect(inc.disabled).toBe(false);

    dec.click();
    expect(element.getAttribute("value")).toBe("6");
    expect(dec.disabled).toBe(true);
  });

  it("手动输入超界数值失焦后自动钳制到合法区间并支持小数步进精度", () => {
    const element = document.createElement("matt-number-input");
    element.setAttribute("value", "0.1");
    element.setAttribute("min", "0");
    element.setAttribute("max", "1");
    element.setAttribute("step", "0.2");
    document.body.append(element);

    const inc = element.querySelector<HTMLButtonElement>("[data-increment]");
    const input = element.querySelector<HTMLInputElement>("input");
    inc?.click();
    expect(element.getAttribute("value")).toBe("0.3");

    if (input) {
      input.value = "9.5";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    expect(element.getAttribute("value")).toBe("1");
    expect(input?.value).toBe("1");
  });

  it("禁用态同步关闭输入框与增减按钮", () => {
    const element = document.createElement("matt-number-input");
    element.setAttribute("value", "4");
    element.setAttribute("disabled", "");
    document.body.append(element);

    const dec = element.querySelector<HTMLButtonElement>("[data-decrement]");
    const inc = element.querySelector<HTMLButtonElement>("[data-increment]");
    const input = element.querySelector<HTMLInputElement>("input");
    expect(dec?.disabled).toBe(true);
    expect(inc?.disabled).toBe(true);
    expect(input?.disabled).toBe(true);
  });
});
