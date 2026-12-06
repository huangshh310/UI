/** MattCheckbox 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCheckbox } from "../index.js";

void MattCheckbox;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-checkbox", () => {
  it("接管 light DOM 原生 checkbox，点击后同步 host checked attribute", () => {
    const element = document.createElement("matt-checkbox");
    element.innerHTML = '<input type="checkbox" aria-label="接收更新">';
    document.body.append(element);
    const input = element.querySelector("input");

    expect(element.shadowRoot).toBeNull();
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    input?.click();

    expect(element.hasAttribute("checked")).toBe(true);
    expect(input?.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("host checked attribute 会同步到补全或接管的原生 input", () => {
    const element = document.createElement("matt-checkbox");
    element.setAttribute("checked", "");
    document.body.append(element);
    expect(element.querySelector("input")?.checked).toBe(true);
  });
});
