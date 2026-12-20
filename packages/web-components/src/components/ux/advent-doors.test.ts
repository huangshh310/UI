/** matt-advent-doors 的 SSR-first 行为规约。 */
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { registerMattUxElements } from "../../ux/register.js";

beforeAll(() => {
  registerMattUxElements();
});

afterEach(() => {
  document.body.innerHTML = "";
});

/** 门元素在宿主之后升级，宿主在微任务中批量重算状态 */
const mount = async (attrs: string): Promise<HTMLElement> => {
  const host = document.createElement("div");
  host.innerHTML = `<matt-advent-doors ${attrs}>
    <matt-advent-door day="1">热可可</matt-advent-door>
    <matt-advent-door day="2" color="success">贴纸</matt-advent-door>
    <matt-advent-door day="3">手套</matt-advent-door>
  </matt-advent-doors>`;
  document.body.append(host);
  await Promise.resolve();
  const element = host.querySelector("matt-advent-doors");
  if (!(element instanceof HTMLElement)) throw new Error("缺少 matt-advent-doors");
  return element;
};

const door = (element: HTMLElement, day: number): HTMLButtonElement => {
  const button = element.querySelector(`matt-advent-door[day="${day}"] button[data-part="door"]`);
  if (!(button instanceof HTMLButtonElement)) throw new Error(`缺少第 ${day} 扇门`);
  return button;
};

describe("matt-advent-doors", () => {
  it("原地接管 SSR 内容并按 today 写入门的状态与无障碍名称", async () => {
    const element = await mount('heading="十二月" today="2"');
    const first = element.querySelector('matt-advent-door[day="1"]');
    expect(first?.querySelector('[data-part="content"]')?.textContent).toBe("热可可");
    expect(door(element, 1).getAttribute("aria-label")).toBe("第 1 扇门，可以打开");
    expect(door(element, 3).getAttribute("aria-label")).toBe("第 3 扇门，未到日期");
    expect(element.querySelector('[data-part="header"]')?.textContent).toContain("还有 2 扇门可开");
  });

  it("开启到期的门：写回 opened 并派发 change 与 matt-open", async () => {
    const element = await mount('today="2"');
    const changes: number[][] = [];
    const opened: string[] = [];
    element.addEventListener("change", (event) => {
      if (event instanceof CustomEvent) changes.push(event.detail.opened);
    });
    element.addEventListener("matt-open", (event) => {
      if (event instanceof CustomEvent) opened.push(event.detail.label);
    });
    door(element, 2).click();
    expect(element.getAttribute("opened")).toBe("2");
    expect(changes).toEqual([[2]]);
    expect(opened).toEqual(["贴纸"]);
    expect(element.querySelector('matt-advent-door[day="2"]')?.getAttribute("data-state")).toBe(
      "open",
    );
  });

  it("上锁的门抖动并派发 matt-locked，文案模板可覆盖", async () => {
    const element = await mount('today="1" label-locked="Wait {days} more days"');
    const locked: number[] = [];
    element.addEventListener("matt-locked", (event) => {
      if (event instanceof CustomEvent) locked.push(event.detail.daysLeft);
    });
    door(element, 3).click();
    expect(locked).toEqual([2]);
    expect(element.querySelector('matt-advent-door[day="3"]')?.hasAttribute("data-shake")).toBe(
      true,
    );
    expect(element.querySelector('[data-part="message"]')?.textContent).toBe("Wait 2 more days");
  });

  it("opened 属性在升级前赋值也能保留", async () => {
    const element = await mount('today="3" opened="1,3"');
    expect(door(element, 1).getAttribute("aria-expanded")).toBe("true");
    expect(door(element, 2).getAttribute("aria-expanded")).toBe("false");
    expect(element.querySelector('[data-part="header"]')?.textContent).toContain("还有 1 扇门可开");
  });
});
