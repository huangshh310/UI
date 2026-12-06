/** matt-dialog 的行为规约：公开入口注册后的模态浮层。 */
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

const renderDialog = () => {
  document.body.innerHTML = `
    <matt-dialog label="项目设置">
      <button slot="trigger">打开设置</button>
      <span slot="title">项目设置</span>
      <p>设置内容</p>
    </matt-dialog>
  `;
  return required(document.querySelector("matt-dialog"));
};

describe("matt-dialog", () => {
  it("点击触发器打开原生 dialog，关闭按钮关闭并派发 change", async () => {
    const element = renderDialog();
    await Promise.resolve();
    const trigger = required(element.querySelector('[slot="trigger"]') as HTMLButtonElement | null);
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    trigger.click();
    expect(element.hasAttribute("open")).toBe(true);
    const dialog = required(element.shadowRoot?.querySelector("dialog"));
    expect(isDialogOpen(dialog)).toBe(true);

    const close = required(
      element.shadowRoot?.querySelector('[data-part="close"]') as HTMLButtonElement | null,
    );
    close.click();
    expect(element.hasAttribute("open")).toBe(false);
    expect(onChange).toHaveBeenCalled();
  });
});
