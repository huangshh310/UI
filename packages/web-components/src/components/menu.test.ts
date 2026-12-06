/** matt-menu 的 SSR-first 行为规约：公开入口注册后的动作菜单。 */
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

const ssrMarkup = `
  <button type="button" data-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="project-menu">操作</button>
  <div data-popup role="menu" id="project-menu" aria-label="项目操作" hidden>
    <matt-menu-item value="rename" role="menuitem" tabindex="-1">重命名</matt-menu-item>
    <matt-menu-item value="copy" role="menuitem" tabindex="-1">复制链接</matt-menu-item>
    <matt-menu-item value="archive" role="menuitem" tabindex="-1" disabled>归档</matt-menu-item>
  </div>`;

const renderMenu = (markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-menu label="项目操作">${markup}</matt-menu>`;
  return required(document.querySelector("matt-menu"));
};

describe("matt-menu", () => {
  it("接管 light DOM trigger/popup/items，点击动作项后派发 select、关闭菜单", async () => {
    const element = renderMenu();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = required(element.querySelector("[data-trigger]") as HTMLButtonElement | null);
    const popup = required(element.querySelector("[data-popup]"));
    const item = required(element.querySelector('[value="copy"]') as HTMLElement);
    const onSelect = vi.fn<(event: Event) => void>();
    element.addEventListener("select", onSelect);

    expect(element.shadowRoot).toBeNull();
    trigger.click();
    expect(element.hasAttribute("open")).toBe(true);
    expect(popup.hasAttribute("hidden")).toBe(false);
    item.click();

    expect(element.hasAttribute("open")).toBe(false);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect((required(onSelect.mock.calls[0])[0] as CustomEvent).detail.value).toBe("copy");
  });

  it("方向键跳过禁用项，Enter 激活动作，Escape 关闭并还回触发器焦点", async () => {
    const element = renderMenu();
    await Promise.resolve();
    await Promise.resolve();
    const trigger = required(element.querySelector("[data-trigger]") as HTMLButtonElement | null);
    const popup = required(element.querySelector("[data-popup]") as HTMLElement);
    const onSelect = vi.fn<(event: Event) => void>();
    element.addEventListener("select", onSelect);

    trigger.focus();
    trigger.click();
    const firstItem = element.querySelector('[value="rename"]') as HTMLElement;
    expect(document.activeElement).toBe(firstItem);
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect((required(onSelect.mock.calls[0])[0] as CustomEvent).detail.value).toBe("copy");

    trigger.click();
    popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("旧 slot markup 在客户端迁移为 trigger/popup/items 结构", () => {
    const element = renderMenu(
      `<button slot="trigger">操作</button><matt-menu-item value="rename">重命名</matt-menu-item>`,
    );
    expect(element.shadowRoot).toBeNull();
    expect(element.querySelector("[data-trigger]")?.textContent).toContain("操作");
    expect(element.querySelector("[data-popup] matt-menu-item")?.textContent).toContain("重命名");
  });
});
