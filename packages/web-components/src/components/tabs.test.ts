/** matt-tabs 的行为规约：公开入口注册后的组合行为。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattTab, MattTabList, MattTabPanel, MattTabs } from "../index.js";

void MattTab;
void MattTabList;
void MattTabPanel;
void MattTabs;

afterEach(() => {
  document.body.innerHTML = "";
});

const renderTabs = () => {
  document.body.innerHTML = `
    <matt-tabs value="general">
      <matt-tab-list>
        <matt-tab value="general">常规</matt-tab>
        <matt-tab value="security">安全</matt-tab>
      </matt-tab-list>
      <matt-tab-panel value="general">常规内容</matt-tab-panel>
      <matt-tab-panel value="security">安全内容</matt-tab-panel>
    </matt-tabs>
  `;
  return {
    tabs: document.querySelector("matt-tabs"),
    tabItems: [...document.querySelectorAll("matt-tab")],
    panels: [...document.querySelectorAll("matt-tab-panel")],
  };
};

describe("matt-tabs", () => {
  it("点击 tab 后同步选中态并只显示对应面板", async () => {
    const { tabs, tabItems, panels } = renderTabs();
    await Promise.resolve();
    await Promise.resolve();
    const security = tabItems[1]?.shadowRoot?.querySelector('[role="tab"]');
    const onChange = vi.fn<(event: Event) => void>();
    tabs?.addEventListener("change", onChange);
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
    const general = tabItems[0]?.shadowRoot?.querySelector('[role="tab"]');
    general?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(tabs?.getAttribute("value")).toBe("security");
  });
});
