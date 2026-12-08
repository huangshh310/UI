/** MattInputGroup 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattInputGroup } from "../index.js";

void MattInputGroup;

afterEach(() => {
  document.body.innerHTML = "";
});

const mount = (html: string): HTMLElement => {
  const element = document.createElement("matt-input-group");
  element.innerHTML = html;
  document.body.append(element);
  return element;
};

describe("matt-input-group", () => {
  it("补齐 role=group 且不创建 shadow root", () => {
    const element = mount('<input type="text">');
    expect(element.shadowRoot).toBeNull();
    expect(element.getAttribute("role")).toBe("group");
  });

  it("点击附加区空白把焦点交还输入控件", () => {
    const element = mount(
      '<div data-slot="input-group-addon" data-align="inline-start"><span data-slot="input-group-text">https://</span></div><input type="text">',
    );
    const addon = element.querySelector('[data-slot="input-group-addon"]') as HTMLElement;
    const input = element.querySelector("input") as HTMLInputElement;

    addon.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.activeElement).toBe(input);
  });

  it("点击附加区内按钮或控件本身不转移焦点", () => {
    const element = mount(
      '<input type="text"><div data-slot="input-group-addon" data-align="inline-end"><button type="button">×</button></div>',
    );
    const button = element.querySelector("button") as HTMLButtonElement;
    const input = element.querySelector("input") as HTMLInputElement;

    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.activeElement).not.toBe(input);
  });

  it("为 svg 补齐 aria-hidden，保留已有声明", () => {
    const element = mount(
      '<div data-slot="input-group-addon"><svg viewBox="0 0 24 24"></svg><svg aria-hidden="false"></svg></div><input type="text">',
    );
    const svgs = element.querySelectorAll("svg");
    expect(svgs[0]!.getAttribute("aria-hidden")).toBe("true");
    expect(svgs[1]!.getAttribute("aria-hidden")).toBe("false");
  });

  it("断开后移除监听器，重挂后行为恢复", () => {
    const element = mount('<div data-slot="input-group-addon">@</div><input type="text">');
    const addon = element.querySelector('[data-slot="input-group-addon"]') as HTMLElement;
    const input = element.querySelector("input") as HTMLInputElement;

    element.remove();
    document.body.append(element);
    addon.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.activeElement).toBe(input);
  });
});
