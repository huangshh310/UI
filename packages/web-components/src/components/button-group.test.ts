/** MattButtonGroup 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattButtonGroup } from "../index.js";

void MattButtonGroup;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-button-group", () => {
  it("补齐 role=group 并同步 orientation 镜像", () => {
    const element = document.createElement("matt-button-group");
    element.setAttribute("orientation", "vertical");
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.getAttribute("role")).toBe("group");
    expect(element.dataset.orientation).toBe("vertical");
  });

  it("orientation 缺省时镜像 horizontal，变更时保持同步", () => {
    const element = document.createElement("matt-button-group");
    document.body.append(element);

    expect(element.dataset.orientation).toBe("horizontal");
    element.setAttribute("orientation", "vertical");
    expect(element.dataset.orientation).toBe("vertical");
  });

  it("保留 light DOM 子件结构不重建", () => {
    const element = document.createElement("matt-button-group");
    element.innerHTML =
      '<matt-button><button type="button">左</button></matt-button><matt-button><button type="button">右</button></matt-button>';
    document.body.append(element);

    expect(element.querySelectorAll("matt-button")).toHaveLength(2);
  });

  it("尊重消费方已有的 role", () => {
    const element = document.createElement("matt-button-group");
    element.setAttribute("role", "toolbar");
    document.body.append(element);
    expect(element.getAttribute("role")).toBe("toolbar");
  });
});
