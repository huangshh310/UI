/** matt-select 的 SSR-first 行为规约：公开入口注册后的选择器组合。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattOption, MattSelect } from "../index.js";

void MattOption;
void MattSelect;

afterEach(() => {
  document.body.innerHTML = "";
});

const ssrMarkup = `
  <button type="button" data-trigger aria-haspopup="listbox" aria-expanded="false" aria-controls="plan-listbox" aria-label="套餐">
    <span data-value>免费版</span><span data-icon aria-hidden="true">⌄</span>
  </button>
  <div data-popup role="listbox" id="plan-listbox" aria-label="套餐" hidden>
    <matt-option value="free" role="option" aria-selected="true" tabindex="-1">免费版</matt-option>
    <matt-option value="pro" role="option" aria-selected="false" tabindex="-1">专业版</matt-option>
    <matt-option value="team" role="option" aria-selected="false" aria-disabled="true" tabindex="-1" disabled>团队版</matt-option>
  </div>`;

const renderSelect = (markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-select label="套餐" value="free">${markup}</matt-select>`;
  return document.querySelector("matt-select");
};

const parts = (element: Element | null) => ({
  trigger: element?.querySelector("[data-trigger]") as HTMLButtonElement,
  popup: element?.querySelector("[data-popup]") as HTMLElement,
});

describe("matt-select", () => {
  it("接管 light DOM trigger/popup/options，点击选项后更新 value 与触发文本", async () => {
    const element = renderSelect();
    await Promise.resolve();
    const { trigger, popup } = parts(element);
    const onChange = vi.fn<(event: Event) => void>();
    element?.addEventListener("change", onChange);

    expect(element?.shadowRoot).toBeNull();
    trigger.click();
    expect(element?.hasAttribute("open")).toBe(true);
    element
      ?.querySelector('[value="pro"]')
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(element?.getAttribute("value")).toBe("pro");
    expect(trigger.textContent).toContain("专业版");
    expect(element?.hasAttribute("open")).toBe(false);
    expect(popup.hasAttribute("hidden")).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("方向键跳过禁用项，Enter 选中，Escape 关闭并还回焦点", async () => {
    const element = renderSelect();
    await Promise.resolve();
    const { trigger, popup } = parts(element);
    trigger.focus();
    trigger.click();

    const selectedOption = element?.querySelector('[value="free"]') as HTMLElement;
    expect(document.activeElement).toBe(selectedOption);
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(element?.getAttribute("value")).toBe("pro");

    trigger.click();
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element?.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("typeahead 移动高亮，外部直接设置 open 时也初始化键盘高亮", async () => {
    const element = renderSelect();
    await Promise.resolve();
    const { popup } = parts(element);
    element?.setAttribute("open", "");
    await Promise.resolve();

    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "专", bubbles: true }));
    expect(element?.querySelector('[value="pro"]')?.getAttribute("data-active")).toBe("true");
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(element?.getAttribute("value")).toBe("pro");
  });

  it("旧裸 option markup 在客户端迁移为 trigger/popup/options 结构", () => {
    const element = renderSelect(`<matt-option value="free">免费版</matt-option>`);
    expect(element?.shadowRoot).toBeNull();
    expect(element?.querySelector("[data-trigger]")).not.toBeNull();
    expect(element?.querySelector("[data-popup] matt-option")?.textContent).toContain("免费版");
  });
});
