/**
 * matt-accordion 的 SSR-first 行为规约。
 * 公开契约：item 内的原生 trigger button 与 panel div 可由服务端直接渲染，升级时接管而不是替换。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattAccordion, MattAccordionItem } from "../index.js";

void MattAccordion;
void MattAccordionItem;

afterEach(() => {
  document.body.innerHTML = "";
});

const ssrItem = (value: string, title: string, content: string, open = false) => `
  <matt-accordion-item value="${value}"${open ? " open" : ""}>
    <button type="button" data-trigger id="${value}-trigger" aria-expanded="${open}" aria-controls="${value}-panel">
      <span data-title>${title}</span>
    </button>
    <div data-panel id="${value}-panel" role="region" aria-labelledby="${value}-trigger"${open ? "" : " hidden"}>
      <div data-panel-body>${content}</div>
    </div>
  </matt-accordion-item>`;

const fixture = (multiple = false) => {
  const element = document.createElement("matt-accordion");
  if (multiple) element.setAttribute("multiple", "");
  element.innerHTML = `${ssrItem("one", "第一项", "一")}${ssrItem("two", "第二项", "二")}`;
  document.body.append(element);
  return element;
};

const items = (root: HTMLElement) =>
  Array.from(root.querySelectorAll("matt-accordion-item")) as HTMLElement[];
const trigger = (item: HTMLElement | undefined) => item?.querySelector("[data-trigger]");

describe("matt-accordion", () => {
  it("接管 light DOM trigger/panel，点击后同步 open、aria 与 hidden", () => {
    const element = fixture();
    const first = items(element)[0];
    const firstTrigger = trigger(first) as HTMLButtonElement | undefined;

    expect(first?.shadowRoot).toBeNull();
    expect(firstTrigger).not.toBeNull();
    firstTrigger?.click();

    expect(first?.hasAttribute("open")).toBe(true);
    expect(firstTrigger?.getAttribute("aria-expanded")).toBe("true");
    expect(first?.querySelector("[data-panel]")?.hasAttribute("hidden")).toBe(false);
  });

  it("默认单开：展开第二项会收起第一项并派发 change", () => {
    const element = fixture();
    const [first, second] = items(element);
    const secondPanel = second?.querySelector("[data-panel]");
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    (trigger(first) as HTMLButtonElement | undefined)?.click();
    (trigger(second) as HTMLButtonElement | undefined)?.click();

    expect(second?.hasAttribute("open")).toBe(true);
    expect(first?.hasAttribute("open")).toBe(false);
    expect(secondPanel?.hasAttribute("hidden")).toBe(false);
    expect(onChange).toHaveBeenCalled();
  });

  it("单开模式初始化时只保留第一个 open 条目", () => {
    const element = document.createElement("matt-accordion");
    element.innerHTML = `${ssrItem("one", "第一项", "一", true)}${ssrItem("two", "第二项", "二", true)}`;
    document.body.append(element);

    const [first, second] = items(element);
    expect(first?.hasAttribute("open")).toBe(true);
    expect(second?.hasAttribute("open")).toBe(false);
  });

  it("multiple 模式允许同时展开多项", () => {
    const element = fixture(true);
    const [first, second] = items(element);
    (trigger(first) as HTMLButtonElement | undefined)?.click();
    (trigger(second) as HTMLButtonElement | undefined)?.click();

    expect(first?.hasAttribute("open")).toBe(true);
    expect(second?.hasAttribute("open")).toBe(true);
  });

  it("方向键在可用触发器之间移动焦点并跳过禁用项", () => {
    const element = fixture();
    const disabled = document.createElement("matt-accordion-item");
    disabled.setAttribute("disabled", "");
    disabled.innerHTML = `
      <button type="button" data-trigger id="disabled-trigger" aria-expanded="false" aria-controls="disabled-panel">
        <span data-title>禁用项</span>
      </button>
      <div data-panel id="disabled-panel" role="region" aria-labelledby="disabled-trigger" hidden>
        <div data-panel-body>禁用</div>
      </div>`;
    element.insertBefore(disabled, element.children[1] ?? null);
    const [first, , third] = items(element);
    const firstTrigger = trigger(first) as HTMLButtonElement | undefined;
    const thirdTrigger = trigger(third) as HTMLButtonElement | undefined;

    firstTrigger?.focus();
    firstTrigger?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }),
    );
    expect(element.ownerDocument.activeElement).toBe(thirdTrigger);

    thirdTrigger?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, composed: true }),
    );
    expect(element.ownerDocument.activeElement).toBe(firstTrigger);
  });

  it("旧 slot markup 在客户端升级时迁移为 SSR-first trigger/panel 结构", () => {
    const element = document.createElement("matt-accordion");
    element.innerHTML = `
      <matt-accordion-item value="legacy">
        <span slot="trigger">旧触发器</span>
        <p>旧面板内容</p>
      </matt-accordion-item>`;
    document.body.append(element);
    const item = element.querySelector("matt-accordion-item");

    expect(item?.shadowRoot).toBeNull();
    expect(item?.querySelector("[data-trigger]")?.textContent).toContain("旧触发器");
    expect(item?.querySelector("[data-panel]")?.textContent).toContain("旧面板内容");
  });
});
