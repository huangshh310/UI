/**
 * matt-radio-group 的 SSR-first 行为规约。
 * 测试接缝：@matt-ui/web-components 的公开入口注册后的自定义元素组合。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattRadio, MattRadioGroup } from "../index.js";

void MattRadio;
void MattRadioGroup;

afterEach(() => {
  document.body.innerHTML = "";
});

const radioMarkup = (value: string, label: string, checked = false) => `
  <matt-radio value="${value}"${checked ? " checked" : ""}>
    <label data-option>
      <input type="radio" name="plan" value="${value}"${checked ? " checked" : ""} tabindex="${checked ? 0 : -1}" aria-label="${label}">
      <span data-text>${label}</span>
    </label>
  </matt-radio>`;

const renderGroup = async () => {
  document.body.innerHTML = `
    <matt-radio-group value="pro" label="套餐">
      ${radioMarkup("free", "免费版")}
      ${radioMarkup("pro", "专业版", true)}
      ${radioMarkup("team", "团队版")}
    </matt-radio-group>
  `;
  await Promise.resolve();
  const group = document.querySelector("matt-radio-group");
  const radios = [...document.querySelectorAll("matt-radio")];
  return { group, radios };
};

const control = (radio: Element | undefined) => radio?.querySelector("input[type='radio']");

describe("matt-radio-group", () => {
  it("接管 light DOM radio，由组统一管理单选状态、漫游 tabindex 与 change 事件", async () => {
    const { group, radios } = await renderGroup();
    const controls = radios.map((radio) => control(radio));

    expect(radios[0]?.shadowRoot).toBeNull();
    expect((controls[0] as HTMLInputElement | undefined)?.checked).toBe(false);
    expect((controls[1] as HTMLInputElement | undefined)?.checked).toBe(true);
    expect(controls[0]?.getAttribute("tabindex")).toBe("-1");
    expect(controls[1]?.getAttribute("tabindex")).toBe("0");

    const onChange = vi.fn<(event: Event) => void>();
    group?.addEventListener("change", onChange);
    controls[0]?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(group?.getAttribute("value")).toBe("free");
    expect((controls[0] as HTMLInputElement | undefined)?.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("组禁用时同步公开 aria-disabled，点击不会改变选中值", async () => {
    document.body.innerHTML = `
      <matt-radio-group value="pro" label="套餐" disabled>
        ${radioMarkup("free", "免费版")}
        ${radioMarkup("pro", "专业版", true)}
      </matt-radio-group>
    `;
    await Promise.resolve();
    await Promise.resolve();
    const group = document.querySelector("matt-radio-group");
    const firstControl = control(document.querySelector("matt-radio") ?? undefined);
    expect(firstControl?.getAttribute("aria-disabled")).toBe("true");
    firstControl?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(group?.getAttribute("value")).toBe("pro");
  });

  it("方向键在选项间移动并选中下一个启用项", async () => {
    const { group, radios } = await renderGroup();
    control(radios[0])?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(group?.getAttribute("value")).toBe("pro");
    control(radios[1])?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(group?.getAttribute("value")).toBe("team");
  });

  it("宿主没有 name 时保留 SSR input 已有的组内表单名称", async () => {
    document.body.innerHTML = `
      <matt-radio-group value="pro" label="套餐">
        <matt-radio value="pro" checked>
          <label data-option><input type="radio" name="checkout-plan" value="pro" checked aria-label="专业版"><span data-text>专业版</span></label>
        </matt-radio>
      </matt-radio-group>
    `;
    await Promise.resolve();
    await Promise.resolve();
    expect(document.querySelector("input[type='radio']")?.getAttribute("name")).toBe(
      "checkout-plan",
    );
  });

  it("旧裸文本迁移结构使用组实例唯一 name，避免同页单选组串扰", async () => {
    document.body.innerHTML = `
      <matt-radio-group value="one" label="第一组"><matt-radio value="one">一</matt-radio></matt-radio-group>
      <matt-radio-group value="two" label="第一组"><matt-radio value="two">二</matt-radio></matt-radio-group>
    `;
    await Promise.resolve();
    await Promise.resolve();
    const names = [...document.querySelectorAll("input[type='radio']")].map((input) =>
      input.getAttribute("name"),
    );
    expect(names[0]).toBeTruthy();
    expect(names[1]).toBeTruthy();
    expect(names[0]).not.toBe(names[1]);
  });
});
