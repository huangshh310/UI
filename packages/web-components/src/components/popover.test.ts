/** matt-popover 的行为规约：公开入口注册后的非模态浮层。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattPopover } from "../index.js";

void MattPopover;

afterEach(() => {
  document.body.innerHTML = "";
});

const renderPopover = () => {
  document.body.innerHTML = `
    <matt-popover label="更多操作">
      <button slot="trigger">更多</button>
      <button>复制链接</button>
    </matt-popover>
  `;
  return document.querySelector("matt-popover");
};

describe("matt-popover", () => {
  it("点击触发器切换浮层并派发 change", async () => {
    const element = renderPopover();
    await Promise.resolve();
    const trigger = element?.querySelector('[slot="trigger"]') as HTMLButtonElement | null;
    const onChange = vi.fn<(event: Event) => void>();
    element?.addEventListener("change", onChange);

    trigger?.click();
    expect(element?.hasAttribute("open")).toBe(true);
    const popup = element?.shadowRoot?.querySelector('[part="popup"]');
    expect(popup?.hasAttribute("hidden")).toBe(false);

    trigger?.click();
    expect(element?.hasAttribute("open")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("外部点击与 Escape 会关闭浮层", async () => {
    const element = renderPopover();
    await Promise.resolve();
    (element?.querySelector('[slot="trigger"]') as HTMLButtonElement | null)?.click();
    expect(element?.hasAttribute("open")).toBe(true);

    document.body.click();
    expect(element?.hasAttribute("open")).toBe(false);

    (element?.querySelector('[slot="trigger"]') as HTMLButtonElement | null)?.click();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element?.hasAttribute("open")).toBe(false);
  });
});
