/** matt-combobox 的行为规约：公开入口注册后的可过滤选择器。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCombobox, MattOption } from "../index.js";

void MattCombobox;
void MattOption;

afterEach(() => {
  document.body.innerHTML = "";
});

const required = <T>(value: T | null | undefined): T => {
  if (!value) throw new Error("测试前置元素不存在");
  return value;
};

const renderCombobox = () => {
  document.body.innerHTML = `
    <matt-combobox label="技术栈" placeholder="搜索技术">
      <matt-option value="next">Next.js</matt-option>
      <matt-option value="vite">Vite</matt-option>
      <matt-option value="vitest">Vitest</matt-option>
    </matt-combobox>
  `;
  return required(document.querySelector("matt-combobox"));
};

describe("matt-combobox", () => {
  it("输入过滤选项，点击后更新 value 与输入文本", async () => {
    const element = renderCombobox();
    await Promise.resolve();
    await Promise.resolve();
    const input = required(element.shadowRoot?.querySelector("input"));
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    input.focus();
    input.value = "vit";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();
    expect(element.shadowRoot?.querySelector('[data-value="next"]')).toBeNull();
    const option = required(
      element.shadowRoot?.querySelector('[data-value="vite"]') as HTMLElement,
    );
    option.click();

    expect(element.getAttribute("value")).toBe("vite");
    expect(input.value).toBe("Vite");
    expect(element.hasAttribute("open")).toBe(false);
    expect((required(onChange.mock.calls[0])[0] as CustomEvent).detail.value).toBe("vite");
  });

  it("焦点留在输入框，方向键移动 active descendant，Enter 选中", async () => {
    const element = renderCombobox();
    await Promise.resolve();
    await Promise.resolve();
    const input = required(element.shadowRoot?.querySelector("input"));

    input.focus();
    input.value = "vit";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(element.getAttribute("value")).toBe("vite");
    expect(element.shadowRoot?.activeElement).toBe(input);
    expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
  });
});
