/** MattItem 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattItem, MattItemGroup } from "../index.js";

void MattItemGroup;

void MattItem;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-item", () => {
  it("同步 data-* 镜像 attribute 供 CSS 契约消费", () => {
    const element = document.createElement("matt-item");
    element.setAttribute("variant", "outline");
    element.setAttribute("size", "sm");
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.dataset.variant).toBe("outline");
    expect(element.dataset.size).toBe("sm");
  });

  it("attribute 缺省时镜像默认值，变更时保持同步", () => {
    const element = document.createElement("matt-item");
    document.body.append(element);

    expect(element.dataset.variant).toBe("default");
    expect(element.dataset.size).toBe("default");

    element.setAttribute("variant", "muted");
    expect(element.dataset.variant).toBe("muted");
  });

  it("保留 SSR 行内分区结构不重建", () => {
    const element = document.createElement("matt-item");
    element.innerHTML =
      '<div data-slot="item-media"><svg></svg></div><div data-slot="item-content"><div data-slot="item-title">报告</div></div>';
    document.body.append(element);

    expect(element.querySelector('[data-slot="item-media"]')).not.toBeNull();
    expect(element.querySelector('[data-slot="item-title"]')?.textContent).toBe("报告");
  });
});

describe("matt-item-group", () => {
  it("行与组语义中性，作者显式 role 不被干预", () => {
    const group = document.createElement("matt-item-group");
    document.body.append(group);
    expect(group.hasAttribute("role")).toBe(false);

    const item = document.createElement("matt-item");
    item.setAttribute("role", "listitem");
    document.body.append(item);
    expect(item.getAttribute("role")).toBe("listitem");
  });
});
