/** MattKbd 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattKbd, MattKbdGroup } from "../index.js";

void MattKbdGroup;

void MattKbd;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-kbd", () => {
  it("注册后升级 light DOM，不创建 shadow root", () => {
    const element = document.createElement("matt-kbd");
    element.textContent = "⌘K";
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.textContent).toBe("⌘K");
  });

  it("为 svg 图标补充 aria-hidden，保留消费方已有的 aria 声明", () => {
    const element = document.createElement("matt-kbd");
    element.innerHTML = '<svg viewBox="0 0 24 24"></svg><svg aria-hidden="false"></svg>';
    document.body.append(element);

    const svgs = element.querySelectorAll("svg");
    expect(svgs[0]!.getAttribute("aria-hidden")).toBe("true");
    expect(svgs[1]!.getAttribute("aria-hidden")).toBe("false");
  });
});

describe("matt-kbd-group", () => {
  it("组合键分组保留全部子节点内容", () => {
    const group = document.createElement("matt-kbd-group");
    group.innerHTML = "<matt-kbd>⌘</matt-kbd><matt-kbd>K</matt-kbd>";
    document.body.append(group);

    expect(group.querySelectorAll("matt-kbd")).toHaveLength(2);
  });
});
