/** MattIconTile 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattIconTile } from "../index.js";

void MattIconTile;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-icon-tile", () => {
  it("同步 data-* 镜像 attribute 供 CSS 契约消费", () => {
    const element = document.createElement("matt-icon-tile");
    element.setAttribute("variant", "soft");
    element.setAttribute("size", "lg");
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.dataset.variant).toBe("soft");
    expect(element.dataset.size).toBe("lg");
    expect(element.dataset.radius).toBe("default");
  });

  it("attribute 缺省时镜像默认值", () => {
    const element = document.createElement("matt-icon-tile");
    document.body.append(element);

    expect(element.dataset.variant).toBe("outline");
    expect(element.dataset.size).toBe("default");
  });

  it("attribute 变更时保持镜像一致", () => {
    const element = document.createElement("matt-icon-tile");
    document.body.append(element);

    element.setAttribute("variant", "solid");
    element.setAttribute("radius", "full");
    expect(element.dataset.variant).toBe("solid");
    expect(element.dataset.radius).toBe("full");
  });

  it("为 light DOM 内的 svg 补充 aria-hidden，保留消费方已有的 aria 声明", () => {
    const element = document.createElement("matt-icon-tile");
    element.innerHTML = '<svg viewBox="0 0 24 24"></svg><svg aria-hidden="false"></svg>';
    document.body.append(element);

    const svgs = element.querySelectorAll("svg");
    expect(svgs[0]!.getAttribute("aria-hidden")).toBe("true");
    expect(svgs[1]!.getAttribute("aria-hidden")).toBe("false");
  });
});
