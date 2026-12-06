/** matt-menu 的行为规约：公开入口注册后的动作菜单。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattMenu, MattMenuItem } from "../index.js";

void MattMenu;
void MattMenuItem;

afterEach(() => {
  document.body.innerHTML = "";
});

const required = <T>(value: T | null | undefined): T => {
  if (!value) throw new Error("测试前置元素不存在");
  return value;
};

const renderMenu = () => {
  document.body.innerHTML = `
    <matt-menu label="项目操作">
      <button slot="trigger">操作</button>
      <matt-menu-item value="rename">重命名</matt-menu-item>
      <matt-menu-item value="copy">复制链接</matt-menu-item>
      <matt-menu-item value="archive" disabled>归档</matt-menu-item>
    </matt-menu>
  `;
  return required(document.querySelector("matt-menu"));
};

describe("matt-menu", () => {
  it("打开菜单并点击动作项后派发 select、关闭菜单", async () => {
    const element = renderMenu();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = required(element.querySelector('[slot="trigger"]') as HTMLButtonElement | null);
    const onSelect = vi.fn<(event: Event) => void>();
    element.addEventListener("select", onSelect);

    trigger.click();
    expect(element.hasAttribute("open")).toBe(true);
    const item = required(element.shadowRoot?.querySelector('[data-value="copy"]') as HTMLElement);
    item.click();

    expect(element.hasAttribute("open")).toBe(false);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect((required(onSelect.mock.calls[0])[0] as CustomEvent).detail.value).toBe("copy");
  });

  it("方向键跳过禁用项，Enter 激活动作，Escape 关闭并还回触发器焦点", async () => {
    const element = renderMenu();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = required(element.querySelector('[slot="trigger"]') as HTMLButtonElement | null);
    const onSelect = vi.fn<(event: Event) => void>();
    element.addEventListener("select", onSelect);

    trigger.click();
    const popup = required(element.shadowRoot?.querySelector('[part="popup"]') as HTMLElement);
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect((required(onSelect.mock.calls[0])[0] as CustomEvent).detail.value).toBe("copy");

    trigger.click();
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
