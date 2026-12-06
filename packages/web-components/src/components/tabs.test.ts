/** matt-tabs 的 SSR-first 行为规约：公开入口注册后的组合行为。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattTab, MattTabList, MattTabPanel, MattTabs } from "../index.js";

void MattTab;
void MattTabList;
void MattTabPanel;
void MattTabs;

afterEach(() => {
  document.body.innerHTML = "";
});

const tabMarkup = (value: string, label: string, selected = false) => `
  <matt-tab value="${value}"${selected ? " selected" : ""}>
    <button type="button" role="tab" id="${value}-tab" aria-selected="${selected}" aria-controls="${value}-panel" tabindex="${selected ? 0 : -1}">${label}</button>
  </matt-tab>`;

const renderTabs = () => {
  document.body.innerHTML = `
    <matt-tabs value="general">
      <matt-tab-list>
        ${tabMarkup("general", "常规", true)}
        ${tabMarkup("security", "安全")}
      </matt-tab-list>
      <matt-tab-panel value="general" id="general-panel" role="tabpanel" aria-labelledby="general-tab">常规内容</matt-tab-panel>
      <matt-tab-panel value="security" id="security-panel" role="tabpanel" aria-labelledby="security-tab" hidden>安全内容</matt-tab-panel>
    </matt-tabs>
  `;
  return {
    tabs: document.querySelector("matt-tabs"),
    tabItems: [...document.querySelectorAll("matt-tab")],
    panels: [...document.querySelectorAll("matt-tab-panel")],
  };
};

const control = (tab: Element | undefined) => tab?.querySelector('[role="tab"]');

describe("matt-tabs", () => {
  it("接管 light DOM tab/panel，点击后同步选中态并只显示对应面板", async () => {
    const { tabs, tabItems, panels } = renderTabs();
    await Promise.resolve();
    await Promise.resolve();
    const security = control(tabItems[1]);
    const onChange = vi.fn<(event: Event) => void>();
    tabs?.addEventListener("change", onChange);

    expect(tabItems[0]?.shadowRoot).toBeNull();
    expect(panels[0]?.shadowRoot).toBeNull();
    security?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(tabs?.getAttribute("value")).toBe("security");
    expect(security?.getAttribute("aria-selected")).toBe("true");
    expect(panels[0]?.hasAttribute("hidden")).toBe(true);
    expect(panels[1]?.hasAttribute("hidden")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("方向键在 tab 间移动并选中", async () => {
    const { tabs, tabItems } = renderTabs();
    await Promise.resolve();
    await Promise.resolve();
    control(tabItems[0])?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    expect(tabs?.getAttribute("value")).toBe("security");
  });

  it("旧裸文本 tab 在客户端升级时补原生 button", async () => {
    document.body.innerHTML = `
      <matt-tabs value="general">
        <matt-tab-list><matt-tab value="general">常规</matt-tab></matt-tab-list>
        <matt-tab-panel value="general">常规内容</matt-tab-panel>
      </matt-tabs>`;
    await Promise.resolve();
    const tab = document.querySelector("matt-tab");
    expect(tab?.shadowRoot).toBeNull();
    expect(tab?.querySelector('[role="tab"]')?.textContent).toContain("常规");
  });
});
