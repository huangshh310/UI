/** matt-popover 的 SSR-first 行为规约：公开入口注册后的非模态浮层。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattPopover } from "../index.js";

void MattPopover;

afterEach(() => {
  document.body.innerHTML = "";
});

const ssrMarkup = `
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="more-popup">更多</button>
  <div data-popup role="dialog" id="more-popup" aria-label="更多操作" hidden>
    <button type="button">复制链接</button>
  </div>`;

const renderPopover = (markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-popover label="更多操作">${markup}</matt-popover>`;
  return document.querySelector("matt-popover");
};

describe("matt-popover", () => {
  it("接管 light DOM trigger/popup，点击后同步 open 与 aria-expanded", async () => {
    const element = renderPopover();
    await Promise.resolve();
    const trigger = element?.querySelector("[data-trigger]") as HTMLButtonElement | null;
    const popup = element?.querySelector("[data-popup]");

    expect(element?.shadowRoot).toBeNull();
    expect(popup?.hasAttribute("hidden")).toBe(true);
    trigger?.click();

    expect(element?.hasAttribute("open")).toBe(true);
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");
    expect(popup?.hasAttribute("hidden")).toBe(false);
  });

  it("再次点击触发器关闭并派发一次开、一次关的 change", async () => {
    const element = renderPopover();
    await Promise.resolve();
    const trigger = element?.querySelector("[data-trigger]") as HTMLButtonElement | null;
    const onChange = vi.fn<(event: Event) => void>();
    element?.addEventListener("change", onChange);

    trigger?.click();
    trigger?.click();

    expect(element?.hasAttribute("open")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("外部点击与 Escape 会关闭浮层", async () => {
    const element = renderPopover();
    await Promise.resolve();
    const trigger = element?.querySelector("[data-trigger]") as HTMLButtonElement | null;
    trigger?.click();
    expect(element?.hasAttribute("open")).toBe(true);

    document.body.click();
    expect(element?.hasAttribute("open")).toBe(false);

    trigger?.click();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element?.hasAttribute("open")).toBe(false);
  });

  it("旧 slot markup 在客户端迁移为 trigger/popup 结构", () => {
    const element = renderPopover(`<button slot="trigger">更多</button><button>复制链接</button>`);
    expect(element?.shadowRoot).toBeNull();
    expect(element?.querySelector("[data-trigger]")?.textContent).toContain("更多");
    expect(element?.querySelector("[data-popup]")?.textContent).toContain("复制链接");
  });
});
