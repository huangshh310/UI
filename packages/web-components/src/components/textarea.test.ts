/** MattTextarea 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattTextarea } from "../index.js";

void MattTextarea;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-textarea", () => {
  it("接管 light DOM 原生 textarea，输入时同步 host value attribute", () => {
    const element = document.createElement("matt-textarea");
    element.innerHTML = '<textarea rows="4" aria-label="说明">第一行</textarea>';
    document.body.append(element);
    const textarea = element.querySelector("textarea");

    expect(element.shadowRoot).toBeNull();
    expect(textarea?.value).toBe("第一行");
    const onInput = vi.fn<(event: Event) => void>();
    element.addEventListener("input", onInput);
    if (textarea) {
      textarea.value = "第一行\n第二行";
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }

    expect(element.getAttribute("value")).toBe("第一行\n第二行");
    expect(onInput).toHaveBeenCalledTimes(1);
  });

  it("host rows、placeholder 与 disabled 会同步到补全的 textarea", () => {
    const element = document.createElement("matt-textarea");
    element.setAttribute("rows", "6");
    element.setAttribute("placeholder", "输入多行内容");
    element.setAttribute("disabled", "");
    document.body.append(element);
    const textarea = element.querySelector("textarea");
    expect(textarea?.rows).toBe(6);
    expect(textarea?.placeholder).toBe("输入多行内容");
    expect(textarea?.disabled).toBe(true);
  });
});
