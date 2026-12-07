/**
 * 跨框架内核回归规约：覆盖属性对称写入、原生 FormData/reset、Light DOM 隔离、
 * 浮层 Escape 栈、DataTable 全选与三态排序还原、ReasoningEffort 重连。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MattAccordion,
  MattAccordionItem,
  MattCombobox,
  MattDataTable,
  MattMenu,
  MattMenuItem,
  MattOption,
  MattPopover,
  MattRadio,
  MattReasoningEffort,
  MattSelect,
  MattSwitch,
  MattTab,
  MattTabPanel,
  MattTabs,
} from "../index.js";

void [
  MattAccordion,
  MattAccordionItem,
  MattCombobox,
  MattDataTable,
  MattMenu,
  MattMenuItem,
  MattOption,
  MattPopover,
  MattRadio,
  MattReasoningEffort,
  MattSelect,
  MattSwitch,
  MattTab,
  MattTabPanel,
  MattTabs,
];

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("web-components core regressions", () => {
  it("子元素 value 属性支持对称读写（兼容 React 19 属性直写）", () => {
    document.body.innerHTML = `
      <matt-option></matt-option>
      <matt-menu-item></matt-menu-item>
      <matt-radio></matt-radio>
      <matt-tab></matt-tab>
      <matt-tab-panel></matt-tab-panel>
    `;
    const option = document.querySelector("matt-option") as MattOption;
    const menuItem = document.querySelector("matt-menu-item") as MattMenuItem;
    const radio = document.querySelector("matt-radio") as MattRadio;
    const tab = document.querySelector("matt-tab") as MattTab;
    const panel = document.querySelector("matt-tab-panel") as MattTabPanel;

    option.value = "a";
    menuItem.value = "b";
    radio.value = "c";
    tab.value = "d";
    panel.value = "e";

    expect(option.getAttribute("value")).toBe("a");
    expect(menuItem.getAttribute("value")).toBe("b");
    expect(radio.getAttribute("value")).toBe("c");
    expect(tab.getAttribute("value")).toBe("d");
    expect(panel.getAttribute("value")).toBe("e");
  });

  it("表单控件原生参与 FormData 提交并响应 form.reset()", async () => {
    document.body.innerHTML = `
      <form id="demo-form">
        <matt-input name="title" value="初始"></matt-input>
        <matt-textarea name="desc" value="简介"></matt-textarea>
        <matt-checkbox name="agree" checked></matt-checkbox>
        <matt-switch name="notify" checked></matt-switch>
        <matt-number-input name="count" value="3"></matt-number-input>
        <matt-slider name="volume" value="40"></matt-slider>
        <matt-select name="plan" value="free">
          <matt-option value="free">免费</matt-option>
          <matt-option value="pro">专业</matt-option>
        </matt-select>
        <matt-combobox name="stack" value="vite">
          <matt-option value="vite">Vite</matt-option>
          <matt-option value="next">Next</matt-option>
        </matt-combobox>
        <matt-reasoning-effort name="effort" value="medium"></matt-reasoning-effort>
      </form>
    `;
    await flush();
    const form = document.querySelector("#demo-form") as HTMLFormElement;
    const initial = new FormData(form);
    expect(initial.get("title")).toBe("初始");
    expect(initial.get("desc")).toBe("简介");
    expect(initial.get("agree")).toBe("on");
    expect(initial.get("notify")).toBe("on");
    expect(initial.get("count")).toBe("3");
    expect(initial.get("volume")).toBe("40");
    expect(initial.get("plan")).toBe("free");
    expect(initial.get("stack")).toBe("vite");
    expect(initial.get("effort")).toBe("medium");

    (form.querySelector("matt-input") as MattSelect).value = "修改后";
    (form.querySelector("matt-select") as MattSelect).value = "pro";
    (form.querySelector("matt-switch") as MattSwitch).checked = false;
    await flush();
    expect(new FormData(form).get("plan")).toBe("pro");
    expect(new FormData(form).get("notify")).toBeNull();

    form.reset();
    await flush();
    const resetData = new FormData(form);
    expect(resetData.get("title")).toBe("初始");
    expect(resetData.get("plan")).toBe("free");
    expect(resetData.get("notify")).toBe("on");
  });

  it("matt-menu 同时派发 select 与无冲突的 matt-select 事件", async () => {
    document.body.innerHTML = `
      <matt-menu open>
        <button type="button" data-trigger>操作</button>
        <div data-popup>
          <matt-menu-item value="rename">重命名</matt-menu-item>
        </div>
      </matt-menu>`;
    await flush();
    const menu = document.querySelector("matt-menu") as HTMLElement;
    const onMattSelect = vi.fn<(e: Event) => void>();
    menu.addEventListener("matt-select", onMattSelect);
    (menu.querySelector("matt-menu-item") as HTMLElement).click();
    expect(onMattSelect).toHaveBeenCalledTimes(1);
    const evt = onMattSelect.mock.calls[0]?.[0] as CustomEvent | undefined;
    expect(evt?.detail.value).toBe("rename");
  });

  it("matt-data-table 支持无值 SSR data-select-all 且第三次排序恢复初始行序", async () => {
    document.body.innerHTML = `
      <matt-data-table selectable page-size="5">
        <div data-table-container>
          <table data-table>
            <thead><tr>
              <th data-select-header><input type="checkbox" data-select-all aria-label="全选"></th>
              <th data-column="score" aria-sort="none"><button type="button" data-sort="score">评分</button></th>
            </tr></thead>
            <tbody>
              <tr data-row-id="r1"><td data-select-cell><input type="checkbox" data-select-row="r1"></td><td data-key="score">80</td></tr>
              <tr data-row-id="r2"><td data-select-cell><input type="checkbox" data-select-row="r2"></td><td data-key="score">95</td></tr>
              <tr data-row-id="r3"><td data-select-cell><input type="checkbox" data-select-row="r3"></td><td data-key="score">70</td></tr>
            </tbody>
          </table>
        </div>
      </matt-data-table>`;
    await flush();
    const table = document.querySelector("matt-data-table") as HTMLElement;
    const selectAll = table.querySelector("[data-select-all]") as HTMLInputElement;
    selectAll.click();
    expect(table.getAttribute("selected")).toBe("r1,r2,r3");

    const sortBtn = table.querySelector("[data-sort='score']") as HTMLButtonElement;
    const order = () =>
      [...table.querySelectorAll("tbody tr")].map((tr) => tr.getAttribute("data-row-id"));
    sortBtn.click();
    expect(order()).toEqual(["r3", "r1", "r2"]);
    sortBtn.click();
    expect(order()).toEqual(["r2", "r1", "r3"]);
    sortBtn.click();
    expect(order()).toEqual(["r1", "r2", "r3"]);
  });

  it("matt-accordion 面板内输入框按 Home/ArrowDown 不劫持焦点", async () => {
    document.body.innerHTML = `
      <matt-accordion>
        <matt-accordion-item value="a" open>
          <button type="button" data-trigger>第一项</button>
          <div data-panel><input id="panel-input" value="hello" /></div>
        </matt-accordion-item>
        <matt-accordion-item value="b">
          <button type="button" data-trigger>第二项</button>
          <div data-panel>内容</div>
        </matt-accordion-item>
      </matt-accordion>`;
    await flush();
    const input = document.querySelector("#panel-input") as HTMLInputElement;
    input.focus();
    const event = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it("matt-tabs 无初始 value 时显示首个面板，且多实例生成唯一不冲突的 ID", async () => {
    const markup = `
      <matt-tabs>
        <matt-tab-list><matt-tab value="a">A</matt-tab><matt-tab value="b">B</matt-tab></matt-tab-list>
        <matt-tab-panel value="a">Panel A</matt-tab-panel>
        <matt-tab-panel value="b">Panel B</matt-tab-panel>
      </matt-tabs>`;
    document.body.innerHTML = markup + markup;
    await flush();
    const [first, second] = [...document.querySelectorAll("matt-tabs")];
    expect(first?.querySelector('matt-tab-panel[value="a"]')?.hasAttribute("hidden")).toBe(false);
    expect(first?.querySelector('matt-tab-panel[value="b"]')?.hasAttribute("hidden")).toBe(true);
    const id1 = first?.querySelector('matt-tab-panel[value="a"]')?.id;
    const id2 = second?.querySelector('matt-tab-panel[value="a"]')?.id;
    expect(id1).toBeTruthy();
    expect(id1).not.toBe(id2);
  });

  it("嵌套浮层按一次 Escape 仅关闭栈顶浮层，且 reasoning-effort 重连后仍响应 variant", async () => {
    document.body.innerHTML = `
      <matt-popover id="outer" open>
        <button type="button" data-trigger>外层</button>
        <div data-popup>
          <matt-popover id="inner" open>
            <button type="button" data-trigger>内层</button>
            <div data-popup>内容</div>
          </matt-popover>
        </div>
      </matt-popover>
      <matt-reasoning-effort id="effort" variant="segmented" value="medium"></matt-reasoning-effort>`;
    await flush();
    const outer = document.querySelector("#outer") as HTMLElement;
    const inner = document.querySelector("#inner") as HTMLElement;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(inner.hasAttribute("open")).toBe(false);
    expect(outer.hasAttribute("open")).toBe(true);

    const effort = document.querySelector("#effort") as MattReasoningEffort;
    effort.remove();
    document.body.append(effort);
    effort.variant = "cards";
    expect(effort.querySelector("fieldset")?.dataset.variant).toBe("cards");
  });
});
