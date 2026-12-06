/** matt-dialog 的 SSR-first 行为规约：公开入口注册后的模态浮层。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattDialog } from "../index.js";

void MattDialog;

const required = <T>(value: T | null | undefined): T => {
  if (!value) throw new Error("测试前置元素不存在");
  return value;
};

afterEach(() => {
  document.body.innerHTML = "";
});

const isDialogOpen = (dialog: HTMLDialogElement): boolean =>
  dialog.hasAttribute("open") || dialog.open;

const ssrMarkup = `
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="settings-dialog">打开设置</button>
  <dialog data-dialog id="settings-dialog" aria-label="项目设置">
    <div data-dialog-header>
      <h2 data-dialog-title>项目设置</h2>
      <button type="button" data-close aria-label="关闭对话框">×</button>
    </div>
    <div data-dialog-body><p>设置内容</p></div>
  </dialog>`;

const renderDialog = (markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-dialog label="项目设置">${markup}</matt-dialog>`;
  return required(document.querySelector("matt-dialog"));
};

describe("matt-dialog", () => {
  it("接管 light DOM trigger/dialog，点击打开，关闭按钮关闭并派发 change", async () => {
    const element = renderDialog();
    await Promise.resolve();
    const trigger = required(element.querySelector("[data-trigger]") as HTMLButtonElement | null);
    const dialog = required(element.querySelector("[data-dialog]") as HTMLDialogElement | null);
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    expect(element.shadowRoot).toBeNull();
    trigger.click();
    expect(element.hasAttribute("open")).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(isDialogOpen(dialog)).toBe(true);

    required(dialog.querySelector("[data-close]") as HTMLButtonElement | null).click();
    expect(element.hasAttribute("open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(onChange).toHaveBeenCalled();
  });

  it("旧 slot markup 在客户端迁移为 trigger/dialog 结构", () => {
    const element = renderDialog(
      `<button slot="trigger">打开设置</button><span slot="title">项目设置</span><p>设置内容</p>`,
    );
    expect(element.shadowRoot).toBeNull();
    expect(element.querySelector("[data-trigger]")?.textContent).toContain("打开设置");
    expect(element.querySelector("[data-dialog]")?.textContent).toContain("设置内容");
  });
});
