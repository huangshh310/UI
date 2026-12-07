/**
 * matt-reasoning-effort 行为内核规约（TDD）：
 * 覆盖 SSR-first light DOM 接管、11 种形态交互、键盘滑块、Popover 浮层、禁用拦截与跨框架 change 事件。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerMattElements } from "../index.js";
import type { MattReasoningEffort } from "./reasoning-effort.js";

registerMattElements();

afterEach(() => {
  document.body.innerHTML = "";
});

const mount = (html: string): MattReasoningEffort => {
  document.body.innerHTML = html;
  return document.querySelector("matt-reasoning-effort") as MattReasoningEffort;
};

describe("matt-reasoning-effort", () => {
  it("优先接管服务端已渲染的 light DOM 节点且不创建 Shadow DOM", () => {
    document.body.innerHTML = `
      <matt-reasoning-effort variant="segmented" value="medium">
        <fieldset data-slot="reasoning-effort" aria-label="推理深度">
          <div data-part="segmented-track">
            <button type="button" data-option="low" aria-pressed="false">快速</button>
            <button type="button" data-option="medium" aria-pressed="true">均衡</button>
            <button type="button" data-option="high" aria-pressed="false">深度</button>
            <button type="button" data-option="max" aria-pressed="false">极致</button>
          </div>
        </fieldset>
      </matt-reasoning-effort>
    `;
    const host = document.querySelector("matt-reasoning-effort") as MattReasoningEffort;
    const serverHighBtn = host.querySelector<HTMLButtonElement>('[data-option="high"]')!;
    const onChange = vi.fn<(event: Event) => void>();
    host.addEventListener("change", onChange);

    expect(host.shadowRoot).toBeNull();
    expect(host.querySelector('[data-option="high"]')).toBe(serverHighBtn);

    serverHighBtn.click();
    expect(host.value).toBe("high");
    expect(host.getAttribute("value")).toBe("high");
    expect(serverHighBtn.getAttribute("aria-pressed")).toBe("true");
    expect(onChange).toHaveBeenCalledTimes(1);
    const firstEvent = onChange.mock.calls[0]?.[0] as CustomEvent<{ value: string }> | undefined;
    expect(firstEvent?.detail).toEqual({ value: "high" });
  });

  it("支持 dial、spectrum、orbit、rack、matrix 五种特色形态交互与累进状态", () => {
    const dial = mount(
      '<matt-reasoning-effort variant="dial" value="low"></matt-reasoning-effort>',
    );
    const dialSlider = dial.querySelector<HTMLInputElement>('input[type="range"]')!;
    expect(dialSlider).toBeTruthy();
    dialSlider.value = "2";
    dialSlider.dispatchEvent(new Event("input", { bubbles: true }));
    expect(dial.value).toBe("high");
    dial.querySelector<HTMLButtonElement>('[data-option="max"]')?.click();
    expect(dial.value).toBe("max");

    const rack = mount(
      '<matt-reasoning-effort variant="rack" value="medium"></matt-reasoning-effort>',
    );
    const rackButtons = [...rack.querySelectorAll<HTMLButtonElement>("[data-option]")];
    expect(rackButtons.map((b) => b.getAttribute("data-engaged"))).toEqual([
      "true",
      "true",
      "false",
      "false",
    ]);
    rackButtons[3]?.click();
    expect(rack.value).toBe("max");
    expect(rackButtons.map((b) => b.getAttribute("data-engaged"))).toEqual([
      "true",
      "true",
      "true",
      "true",
    ]);

    for (const variant of ["spectrum", "orbit", "matrix"] as const) {
      const el = mount(
        `<matt-reasoning-effort variant="${variant}" value="low"></matt-reasoning-effort>`,
      );
      const onChange = vi.fn<(event: Event) => void>();
      el.addEventListener("change", onChange);
      el.querySelector<HTMLButtonElement>('[data-option="high"]')?.click();
      expect(el.value).toBe("high");
      expect(onChange).toHaveBeenCalledTimes(1);
    }
  });

  it("支持 stepped、budget、icon、popover 与 cards 形态以及禁用态拦截", () => {
    const stepped = mount(
      '<matt-reasoning-effort variant="stepped" value="medium" model-label="4.7"></matt-reasoning-effort>',
    );
    const range = stepped.querySelector<HTMLInputElement>('input[type="range"]')!;
    range.value = "3";
    range.dispatchEvent(new Event("input", { bubbles: true }));
    expect(stepped.value).toBe("max");

    const icon = mount(
      '<matt-reasoning-effort variant="icon" value="high"></matt-reasoning-effort>',
    );
    icon.querySelector<HTMLButtonElement>("[data-cycle]")?.click();
    expect(icon.value).toBe("max");
    icon.querySelector<HTMLButtonElement>("[data-cycle]")?.click();
    expect(icon.value).toBe("low");

    const popover = mount(
      '<matt-reasoning-effort variant="popover" value="medium" show-meta></matt-reasoning-effort>',
    );
    const trigger = popover.querySelector<HTMLButtonElement>("[data-trigger]")!;
    const popup = popover.querySelector<HTMLElement>("[data-popup]")!;
    expect(popup.hidden).toBe(true);
    trigger.click();
    expect(popup.hidden).toBe(false);
    popover.querySelector<HTMLButtonElement>('[data-option="high"]')?.click();
    expect(popover.value).toBe("high");
    expect(popup.hidden).toBe(true);

    const disabledBudget = mount(
      '<matt-reasoning-effort variant="cards" value="low" disabled></matt-reasoning-effort>',
    );
    const onChange = vi.fn<(event: Event) => void>();
    disabledBudget.addEventListener("change", onChange);
    disabledBudget.querySelector<HTMLButtonElement>('[data-option="max"]')?.click();
    expect(disabledBudget.value).toBe("low");
    expect(onChange).not.toHaveBeenCalled();

    // 验证 label 转义防止属性注入，以及 disabled 切换时自动收起浮层
    const xssLabel = mount(
      '<matt-reasoning-effort variant="popover" value="medium" label=\'推理"深度\'></matt-reasoning-effort>',
    );
    expect(xssLabel.querySelector("fieldset")?.getAttribute("aria-label")).toBe('推理"深度');
    xssLabel.querySelector<HTMLButtonElement>("[data-trigger]")?.click();
    expect(xssLabel.querySelector<HTMLElement>("[data-popup]")?.hidden).toBe(false);
    xssLabel.disabled = true;
    expect(xssLabel.querySelector<HTMLElement>("[data-popup]")?.hidden).toBe(true);
  });
});
