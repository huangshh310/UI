/** matt-cascader 的 SSR-first 行为规约：层级下钻、搜索、面包屑与键盘提交。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattCascader, MattCascaderOption } from "../index.js";

void MattCascader;
void MattCascaderOption;

afterEach(() => {
  document.body.innerHTML = "";
});

const required = <T>(value: T | null | undefined): T => {
  if (!value) throw new Error("测试前置元素不存在");
  return value;
};

const ssrMarkup = `
  <button data-trigger type="button" role="combobox" aria-expanded="false">请选择…</button>
  <div data-popup hidden>
    <input data-input type="text" placeholder="搜索…">
    <nav data-breadcrumb hidden></nav>
    <div data-listbox role="listbox">
      <matt-cascader-option value="record-id" label="记录 ID">记录 ID</matt-cascader-option>
      <matt-cascader-option value="person" label="人员">人员</matt-cascader-option>
      <matt-cascader-option value="person.name" label="姓名" parent="person" hidden>姓名</matt-cascader-option>
      <matt-cascader-option value="person.email" label="邮箱" parent="person" hidden>邮箱</matt-cascader-option>
      <matt-cascader-option value="version" label="版本" disabled>版本</matt-cascader-option>
    </div>
  </div>`;

const renderCascader = (attrs = "", markup = ssrMarkup) => {
  document.body.innerHTML = `<matt-cascader label="属性" name="attr" ${attrs}>${markup}</matt-cascader>`;
  return required(document.querySelector("matt-cascader"));
};

const parts = (element: Element) => ({
  trigger: required(element.querySelector("[data-trigger]") as HTMLButtonElement | null),
  input: required(element.querySelector("[data-input]") as HTMLInputElement | null),
  popup: required(element.querySelector("[data-popup]") as HTMLElement | null),
  breadcrumb: required(element.querySelector("[data-breadcrumb]") as HTMLElement | null),
});

const row = (element: Element, value: string) =>
  required(element.querySelector(`matt-cascader-option[value="${value}"]`) as HTMLElement | null);

const pressKey = (input: HTMLInputElement, key: string) =>
  input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

describe("matt-cascader", () => {
  it("打开时仅显示根层行，点击分支行下钻到其子层", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger, input } = parts(element);

    trigger.click();
    await Promise.resolve(); // 等待打开后输入框聚焦的 microtask
    expect(element.hasAttribute("open")).toBe(true);
    expect(row(element, "record-id").hidden).toBe(false);
    expect(row(element, "person").hidden).toBe(false);
    expect(row(element, "person.name").hidden).toBe(true);

    row(element, "person").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(row(element, "record-id").hidden).toBe(true);
    expect(row(element, "person.name").hidden).toBe(false);
    expect(row(element, "person.email").hidden).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it("点击叶子行提交 value、回显完整路径并派发 change", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger } = parts(element);
    const onChange = vi.fn<(event: Event) => void>();
    element.addEventListener("change", onChange);

    trigger.click();
    row(element, "person").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    row(element, "person.name").dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(element.getAttribute("value")).toBe("person.name");
    expect(trigger.textContent).toBe("人员 / 姓名");
    expect(element.hasAttribute("open")).toBe(false);
    expect((required(onChange.mock.calls[0])[0] as CustomEvent).detail.value).toBe("person.name");
  });

  it("面包屑随下钻出现，点击段落跳回对应层级", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger, breadcrumb } = parts(element);

    trigger.click();
    expect(breadcrumb.hidden).toBe(true);
    row(element, "person").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(breadcrumb.hidden).toBe(false);

    const back = required(breadcrumb.querySelector('button[data-depth="0"]') as HTMLElement);
    back.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(row(element, "record-id").hidden).toBe(false);
    expect(row(element, "person.name").hidden).toBe(true);
  });

  it("搜索只过滤当前层级行", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger, input } = parts(element);

    trigger.click();
    row(element, "person").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    input.value = "邮";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(row(element, "person.name").hidden).toBe(true);
    expect(row(element, "person.email").hidden).toBe(false);
  });

  it("键盘：方向键高亮，ArrowRight 下钻分支，Backspace 弹层，Enter 提交", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger, input } = parts(element);

    trigger.click();
    pressKey(input, "ArrowDown"); // record-id
    pressKey(input, "ArrowDown"); // person
    expect(input.getAttribute("aria-activedescendant")).toBe(row(element, "person").id);
    input.setSelectionRange(0, 0);
    pressKey(input, "ArrowRight"); // 光标在空输入起始位，下钻 person
    expect(row(element, "person.name").hidden).toBe(false);

    pressKey(input, "Backspace"); // 空查询退回父层
    expect(row(element, "person.name").hidden).toBe(true);
    expect(row(element, "person").hidden).toBe(false);

    pressKey(input, "ArrowDown"); // record-id
    pressKey(input, "Enter");
    expect(element.getAttribute("value")).toBe("record-id");
  });

  it("禁用行不可提交", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger } = parts(element);

    trigger.click();
    row(element, "version").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(element.getAttribute("value")).toBeNull();
    expect(element.hasAttribute("open")).toBe(true);
  });

  it("Escape 关闭并还回触发器焦点", async () => {
    const element = renderCascader();
    await Promise.resolve();
    const { trigger, input } = parts(element);

    trigger.click();
    pressKey(input, "Escape");
    expect(element.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("form.reset 还原初始 value 并回到根层", async () => {
    document.body.innerHTML = `<form><matt-cascader label="属性" name="attr" value="person.name">${ssrMarkup}</matt-cascader></form>`;
    const element = required(document.querySelector("matt-cascader")) as MattCascader;
    const form = required(document.querySelector("form"));
    await Promise.resolve();

    element.value = "record-id";
    form.reset();
    await Promise.resolve();
    expect(element.getAttribute("value")).toBe("person.name");
    const hidden = required(element.querySelector("input[data-form-value]") as HTMLInputElement);
    expect(hidden.value).toBe("person.name");
  });

  it("重开时已选叶子回到其所在层级", async () => {
    const element = renderCascader('value="person.name"');
    await Promise.resolve();
    const { trigger } = parts(element);

    trigger.click();
    expect(row(element, "person.name").hidden).toBe(false);
    expect(row(element, "record-id").hidden).toBe(true);
  });
});
