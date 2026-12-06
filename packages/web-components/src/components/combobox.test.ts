/** matt-combobox 的 SSR-first 行为规约：公开入口注册后的可过滤选择器。 */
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

const ssrMarkup = `
  <input data-input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="tech-listbox" aria-label="技术栈" placeholder="搜索技术">
  <div data-popup role="listbox" id="tech-listbox" aria-label="技术栈" hidden>
    <matt-option id="tech-next" value="next" role="option" aria-selected="false">Next.js</matt-option>
    <matt-option id="tech-vite" value="vite" role="option" aria-selected="false">Vite</matt-option>
    <matt-option id="tech-vitest" value="vitest" role="option" aria-selected="false">Vitest</matt-option>
    <div data-empty hidden>没有匹配项</div>
  </div>`;

const renderCombobox = (markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-combobox label="技术栈" placeholder="搜索技术">${markup}</matt-combobox>`;
  return required(document.querySelector("matt-combobox"));
};

const parts = (element: Element) => ({
  input: required(element.querySelector("[data-input]") as HTMLInputElement | null),
  popup: required(element.querySelector("[data-popup]") as HTMLElement | null),
});

describe("matt-combobox", () => {
  it("接管 light DOM input/popup/options，输入过滤并点击后更新 value 与输入文本", async () => {
    const element = renderCombobox();
    await Promise.resolve();
    const { input, popup } = parts(element);
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    expect(element.shadowRoot).toBeNull();
    input.focus();
    input.value = "vit";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(element.querySelector('[value="next"]')?.hasAttribute("hidden")).toBe(true);
    expect(element.querySelector('[value="vite"]')?.hasAttribute("hidden")).toBe(false);
    element
      .querySelector('[value="vite"]')
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(element.getAttribute("value")).toBe("vite");
    expect(input.value).toBe("Vite");
    expect(element.hasAttribute("open")).toBe(false);
    expect(popup.hasAttribute("hidden")).toBe(true);
    expect((required(onChange.mock.calls[0])[0] as CustomEvent).detail.value).toBe("vite");
  });

  it("焦点留在输入框，方向键移动 active descendant，Enter 选中", async () => {
    const element = renderCombobox();
    await Promise.resolve();
    const { input } = parts(element);

    input.focus();
    input.value = "vit";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(element.getAttribute("value")).toBe("vite");
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
  });

  it("无匹配项时显示 empty 状态，Escape 关闭并还回输入框焦点", () => {
    const element = renderCombobox();
    const { input, popup } = parts(element);
    input.focus();
    input.value = "不存在";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(required(popup.querySelector("[data-empty]")).hasAttribute("hidden")).toBe(false);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it("旧裸 option markup 在客户端迁移为 input/popup/options 结构", () => {
    const element = renderCombobox(`<matt-option value="next">Next.js</matt-option>`);
    expect(element.shadowRoot).toBeNull();
    expect(element.querySelector("[data-input]")).not.toBeNull();
    expect(element.querySelector("[data-popup] matt-option")?.textContent).toContain("Next.js");
  });
});
