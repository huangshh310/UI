/** matt-select 的行为规约：公开入口注册后的选择器组合。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattOption, MattSelect } from "../index.js";

void MattOption;
void MattSelect;

afterEach(() => {
  document.body.innerHTML = "";
});

const renderSelect = () => {
  document.body.innerHTML = `
    <matt-select label="套餐" value="free">
      <matt-option value="free">免费版</matt-option>
      <matt-option value="pro">专业版</matt-option>
      <matt-option value="team" disabled>团队版</matt-option>
    </matt-select>
  `;
  return document.querySelector("matt-select");
};

describe("matt-select", () => {
  it("打开 listbox，点击选项后更新 value、触发文本并派发 change", async () => {
    const element = renderSelect();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = element?.shadowRoot?.querySelector('[part="trigger"]') as HTMLButtonElement;
    const onChange = vi.fn<(event: Event) => void>();
    element?.addEventListener("change", onChange);

    trigger.click();
    expect(element?.hasAttribute("open")).toBe(true);
    const option = element?.shadowRoot?.querySelector('[data-value="pro"]') as HTMLElement;
    option.click();

    expect(element?.getAttribute("value")).toBe("pro");
    expect(trigger.textContent).toContain("专业版");
    expect(element?.hasAttribute("open")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("方向键跳过禁用项，Enter 选中，Escape 关闭并还回焦点", async () => {
    const element = renderSelect();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = element?.shadowRoot?.querySelector('[part="trigger"]') as HTMLButtonElement;
    trigger.click();
    const popup = element?.shadowRoot?.querySelector('[part="popup"]') as HTMLElement;

    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(element?.getAttribute("value")).toBe("free");
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(element?.getAttribute("value")).toBe("pro");

    trigger.click();
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element?.hasAttribute("open")).toBe(false);
    expect(element?.shadowRoot?.activeElement).toBe(trigger);
  });
  it("输入选项首字母移动高亮，Enter 后选中匹配项", async () => {
    const element = renderSelect();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = element?.shadowRoot?.querySelector('[part="trigger"]') as HTMLButtonElement;
    trigger.click();
    const popup = element?.shadowRoot?.querySelector('[part="popup"]') as HTMLElement;

    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "专", bubbles: true }));
    expect(popup.querySelector('[data-value="pro"]')?.getAttribute("data-active")).toBe("true");
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(element?.getAttribute("value")).toBe("pro");
  });
  it("外部直接设置 open 时也初始化键盘高亮", async () => {
    const element = renderSelect();
    await Promise.resolve();
    element?.setAttribute("open", "");
    await Promise.resolve();
    await Promise.resolve();
    const popup = element?.shadowRoot?.querySelector('[part="popup"]') as HTMLElement;

    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(element?.getAttribute("value")).toBe("pro");
  });
});
