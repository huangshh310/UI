/** MattRating 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MattRating } from "../index.js";

void MattRating;

afterEach(() => {
  document.body.innerHTML = "";
});

const mount = (attrs = "", inner = ""): MattRating => {
  const element = document.createElement("matt-rating") as unknown as MattRating;
  for (const pair of attrs.split(" ").filter(Boolean)) {
    const [key = "", value] = pair.split("=");
    if (value === undefined) element.setAttribute(key, "");
    else element.setAttribute(key, value.replaceAll('"', ""));
  }
  if (inner) element.innerHTML = inner;
  document.body.append(element);
  return element;
};

describe("matt-rating", () => {
  it("纯客户端渲染补齐星位结构并同步填充宽度", () => {
    const element = mount('value="3.5"');

    const stars = element.querySelectorAll('[data-part="star"]');
    expect(stars).toHaveLength(5);
    const fills = element.querySelectorAll('[data-part="fill"]') as NodeListOf<HTMLElement>;
    expect(fills[0]!.style.width).toBe("100%");
    expect(fills[3]!.style.width).toBe("50%");
    expect(fills[4]!.style.width).toBe("0%");
  });

  it("adopt SSR 结构不重建星位，只同步状态", () => {
    const starHtml = '<span data-part="star" data-custom="ssr"></span>';
    const element = mount('value="2"', `<div data-part="track">${starHtml.repeat(5)}</div>`);

    const stars = element.querySelectorAll('[data-part="star"]');
    expect(stars[0]!.getAttribute("data-custom")).toBe("ssr");
  });

  it("slider ARIA 与键盘步进：方向键按 step 增减并派发 change", () => {
    const element = mount('value="2" step="0.5"');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    expect(track.getAttribute("role")).toBe("slider");
    expect(track.getAttribute("aria-valuenow")).toBe("2");

    const changes: number[] = [];
    element.addEventListener("matt-change", (event) => {
      changes.push((event as CustomEvent).detail.value);
    });

    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(element.getAttribute("value")).toBe("2.5");
    expect(changes).toEqual([2.5]);

    track.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(element.getAttribute("value")).toBe("5");
    expect(track.getAttribute("aria-valuenow")).toBe("5");
  });

  it("readonly 渲染 img 角色且忽略键盘输入", () => {
    const element = mount('value="4" readonly');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;

    expect(track.getAttribute("role")).toBe("img");
    expect(track.getAttribute("tabindex")).toBeNull();

    const spy = vi.fn<() => void>();
    element.addEventListener("matt-change", spy);
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(spy).not.toHaveBeenCalled();
    expect(element.getAttribute("value")).toBe("4");
  });

  it("disabled 暴露 aria-disabled 且不响应键盘", () => {
    const element = mount('value="2" disabled');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;

    expect(track.getAttribute("aria-disabled")).toBe("true");
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(element.getAttribute("value")).toBe("2");
  });

  it("name 存在时维护同步隐藏 input；disabled 时不提交", () => {
    const form = document.createElement("form");
    document.body.append(form);
    const element = document.createElement("matt-rating") as unknown as MattRating;
    element.setAttribute("name", "score");
    element.setAttribute("value", "3");
    form.append(element);

    const hidden = element.querySelector("input[data-form-value]") as HTMLInputElement;
    expect(hidden).not.toBeNull();
    expect(hidden.value).toBe("3");

    element.setAttribute("disabled", "");
    expect(element.querySelector("input[data-form-value]")).toBeNull();
  });

  it("form.reset 还原初始分值", () => {
    const form = document.createElement("form");
    document.body.append(form);
    const element = document.createElement("matt-rating") as unknown as MattRating;
    element.setAttribute("name", "score");
    element.setAttribute("value", "3");
    form.append(element);

    element.value = 5;
    expect(element.getAttribute("value")).toBe("5");
    form.dispatchEvent(new Event("reset"));
    expect(element.getAttribute("value")).toBe("3");
  });

  it("JS setter 赋值同步 attribute 与填充", () => {
    const element = mount();
    element.value = 4;
    expect(element.getAttribute("value")).toBe("4");
    const fills = element.querySelectorAll('[data-part="fill"]') as NodeListOf<HTMLElement>;
    expect(fills[3]!.style.width).toBe("100%");
  });

  it("断开重挂后交互行为恢复且监听器不叠加", () => {
    const element = mount('value="1"');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    const spy = vi.fn<() => void>();
    element.addEventListener("matt-change", spy);

    element.remove();
    document.body.append(element);
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe("matt-rating 精度与结构契约", () => {
  it("step=0.1 键盘步进无浮点噪声", () => {
    const element = mount('value="0" step="0.1"');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    const values: number[] = [];
    element.addEventListener("matt-change", (event) => {
      values.push((event as CustomEvent).detail.value);
    });
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(values).toEqual([0.1, 0.2, 0.3]);
  });

  it("max 变化后星位数量重建", () => {
    const element = mount('value="3"');
    expect(element.querySelectorAll('[data-part="star"]')).toHaveLength(5);
    element.setAttribute("max", "10");
    expect(element.querySelectorAll('[data-part="star"]')).toHaveLength(10);
    element.setAttribute("max", "3");
    expect(element.querySelectorAll('[data-part="star"]')).toHaveLength(3);
  });

  it("分数初始值键盘步进先对齐再增减，不跳档", () => {
    const element = mount('value="3.7" step="1"');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(element.getAttribute("value")).toBe("5");
  });

  it("step=0 回退整星步进不产生 NaN", () => {
    const element = mount('value="2" step="0"');
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(element.getAttribute("value")).toBe("3");
    expect(track.getAttribute("aria-valuenow")).toBe("3");
  });

  it("元素移动重挂后 form.reset 仍还原首次初始值", () => {
    const form = document.createElement("form");
    document.body.append(form);
    const element = document.createElement("matt-rating") as unknown as MattRating;
    element.setAttribute("value", "3");
    form.append(element);

    element.value = 5;
    // 移动重挂
    element.remove();
    form.append(element);
    expect(element.getAttribute("value")).toBe("5");
    form.dispatchEvent(new Event("reset"));
    expect(element.getAttribute("value")).toBe("3");
  });

  it("作者自写 aria-label 在只读切换中不被覆盖", () => {
    const starHtml = '<span data-part="star"></span>'.repeat(5);
    const element = mount(
      'value="2"',
      `<div data-part="track" aria-label="餐厅评分">${starHtml}</div>`,
    );
    element.setAttribute("readonly", "");
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    expect(track.getAttribute("aria-label")).toBe("餐厅评分");
    element.removeAttribute("readonly");
    expect(track.getAttribute("aria-label")).toBe("餐厅评分");
  });

  it("SSR 数值文本跟随分值更新", () => {
    const starHtml = '<span data-part="star"></span>'.repeat(5);
    const element = mount(
      'value="2"',
      `<div data-part="track">${starHtml}</div><span data-part="value">2.0</span>`,
    );
    const track = element.querySelector('[data-part="track"]') as HTMLElement;
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(element.querySelector('[data-part="value"]')?.textContent).toBe("3.0");
  });
});
