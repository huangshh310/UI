/**
 * MattCollapsible 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCollapsible } from "../index.js";

void MattCollapsible;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-collapsible", () => {
  it("默认收起，点击触发区域展开默认插槽内容并派发 change 事件", () => {
    const element = document.createElement("matt-collapsible");
    element.innerHTML = `<span slot="trigger">高级选项</span><p>高级内容</p>`;
    document.body.append(element);
    const trigger = element.shadowRoot?.querySelector("button");
    const panel = element.shadowRoot?.querySelector('[part="panel"]');
    expect(panel?.hasAttribute("hidden")).toBe(true);

    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);
    trigger?.click();

    expect(element.hasAttribute("open")).toBe(true);
    expect(panel?.hasAttribute("hidden")).toBe(false);
    const event = onChange.mock.calls[0]?.[0] as CustomEvent<{ open: boolean }>;
    expect(event.detail.open).toBe(true);
  });
});
