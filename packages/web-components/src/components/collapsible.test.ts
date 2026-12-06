/**
 * MattCollapsible 的 SSR-first 行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCollapsible } from "../index.js";

void MattCollapsible;

afterEach(() => {
  document.body.innerHTML = "";
});

const ssrMarkup = `
  <button type="button" data-trigger id="advanced-trigger" aria-expanded="false" aria-controls="advanced-panel">高级选项</button>
  <div data-panel id="advanced-panel" role="region" aria-labelledby="advanced-trigger" hidden>
    <div data-panel-body>高级内容</div>
  </div>`;

describe("matt-collapsible", () => {
  it("接管 light DOM trigger/panel，点击后同步 open、aria、hidden 并派发 change", () => {
    const element = document.createElement("matt-collapsible");
    element.innerHTML = ssrMarkup;
    document.body.append(element);
    const trigger = element.querySelector("[data-trigger]");
    const panel = element.querySelector("[data-panel]");

    expect(element.shadowRoot).toBeNull();
    expect(panel?.hasAttribute("hidden")).toBe(true);

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    (trigger as HTMLButtonElement | undefined)?.click();

    expect(element.hasAttribute("open")).toBe(true);
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");
    expect(panel?.hasAttribute("hidden")).toBe(false);
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ open: boolean }>;
    expect(event.detail.open).toBe(true);
  });

  it("disabled 时原生 trigger 被禁用且不切换状态", () => {
    const element = document.createElement("matt-collapsible");
    element.setAttribute("disabled", "");
    element.innerHTML = ssrMarkup;
    document.body.append(element);
    const trigger = element.querySelector("[data-trigger]") as HTMLButtonElement | undefined;

    expect(trigger?.disabled).toBe(true);
    trigger?.click();
    expect(element.hasAttribute("open")).toBe(false);
  });

  it("旧 slot markup 在客户端升级时迁移为 SSR-first 结构", () => {
    const element = document.createElement("matt-collapsible");
    element.innerHTML = `<span slot="trigger">高级选项</span><p>高级内容</p>`;
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.querySelector("[data-trigger]")?.textContent).toContain("高级选项");
    expect(element.querySelector("[data-panel]")?.textContent).toContain("高级内容");
  });
});
