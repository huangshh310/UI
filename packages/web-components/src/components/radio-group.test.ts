/**
 * matt-radio-group 的行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素组合。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattRadio, MattRadioGroup } from "../index.js";

void MattRadio;
void MattRadioGroup;

afterEach(() => {
  document.body.innerHTML = "";
});

const renderGroup = () => {
  document.body.innerHTML = `
    <matt-radio-group value="pro" label="套餐">
      <matt-radio value="free">免费版</matt-radio>
      <matt-radio value="pro">专业版</matt-radio>
      <matt-radio value="team">团队版</matt-radio>
    </matt-radio-group>
  `;
  const group = document.querySelector("matt-radio-group");
  const radios = [...document.querySelectorAll("matt-radio")];
  return { group, radios };
};

describe("matt-radio-group", () => {
  it("由组统一管理单选状态、漫游 tabindex 与 change 事件", async () => {
    const { group, radios } = renderGroup();
    await Promise.resolve();
    const controls = radios.map((radio) => radio.shadowRoot?.querySelector('[role="radio"]'));
    expect(controls[0]?.getAttribute("aria-checked")).toBe("false");
    expect(controls[1]?.getAttribute("aria-checked")).toBe("true");
    expect(controls[0]?.getAttribute("tabindex")).toBe("-1");
    expect(controls[1]?.getAttribute("tabindex")).toBe("0");

    const onChange = vi.fn<(event: Event) => void>();
    group?.addEventListener("change", onChange);
    controls[0]?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(group?.getAttribute("value")).toBe("free");
    expect(controls[0]?.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("组禁用时同步公开 aria-disabled，点击不会改变选中值", async () => {
    document.body.innerHTML = `
      <matt-radio-group value="pro" label="套餐" disabled>
        <matt-radio value="free">免费版</matt-radio>
        <matt-radio value="pro">专业版</matt-radio>
      </matt-radio-group>
    `;
    await Promise.resolve();
    await Promise.resolve();
    const group = document.querySelector("matt-radio-group");
    const first = document.querySelector("matt-radio");
    const control = first?.shadowRoot?.querySelector('[role="radio"]');
    expect(control?.getAttribute("aria-disabled")).toBe("true");
    control?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(group?.getAttribute("value")).toBe("pro");
  });

  it("方向键在选项间移动并选中下一个启用项", async () => {
    const { group, radios } = renderGroup();
    await Promise.resolve();
    const first = radios[0]?.shadowRoot?.querySelector('[role="radio"]');
    first?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(group?.getAttribute("value")).toBe("pro");
    const second = radios[1]?.shadowRoot?.querySelector('[role="radio"]');
    second?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(group?.getAttribute("value")).toBe("team");
  });
});
