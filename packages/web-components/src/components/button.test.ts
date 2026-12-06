/**
 * MattButton 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattButton } from "../index.js";

void MattButton;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-button", () => {
  it("接管既有 light DOM 原生 button，而不是重建服务端结构", () => {
    document.body.innerHTML = `<matt-button><button type="button">保存</button></matt-button>`;
    const element = document.querySelector("matt-button");
    const button = element?.querySelector("button");

    expect(element?.shadowRoot).toBeNull();
    expect(button).toBeTruthy();
    expect(element?.querySelector("button")).toBe(button);
  });

  it("客户端只有文本内容时补全原生 button 并保留文本", () => {
    const element = document.createElement("matt-button");
    element.textContent = "保存";
    document.body.append(element);

    const button = element.querySelector("button");
    expect(button).toBeTruthy();
    expect(button?.getAttribute("type")).toBe("button");
    expect(button?.textContent).toBe("保存");
  });

  it("点击时转发 click，loading 时阻止重复激活并声明 aria-busy / aria-disabled", () => {
    document.body.innerHTML = `<matt-button><button type="button">保存</button></matt-button>`;
    const element = document.querySelector("matt-button");
    const button = element?.querySelector("button");

    const onClick = vi.fn<(event: Event) => void>();
    element?.addEventListener("click", onClick);
    button?.click();
    expect(onClick).toHaveBeenCalledTimes(1);

    element?.setAttribute("loading", "");
    button?.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button?.getAttribute("aria-busy")).toBe("true");
    expect(button?.getAttribute("aria-disabled")).toBe("true");
    expect(button?.hasAttribute("data-loading")).toBe(true);
  });

  it("disabled host attribute 同步到内部原生 button", () => {
    document.body.innerHTML = `<matt-button disabled><button type="button">保存</button></matt-button>`;
    const button = document.querySelector("matt-button button");

    expect((button as HTMLButtonElement | null)?.disabled).toBe(true);
  });
});
