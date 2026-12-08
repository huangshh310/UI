/** MattFrame 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattFrame } from "../index.js";

void MattFrame;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-frame", () => {
  it("attribute 镜像到 data-*：variant/spacing/stacked/dense", () => {
    const element = document.createElement("matt-frame");
    element.setAttribute("variant", "inverse");
    element.setAttribute("spacing", "sm");
    element.setAttribute("stacked", "");
    document.body.append(element);

    expect(element.dataset.variant).toBe("inverse");
    expect(element.dataset.spacing).toBe("sm");
    expect(element.dataset.stacked).toBe("");
    expect(element.dataset.dense).toBeUndefined();
  });

  it("attribute 变化后镜像同步更新", () => {
    const element = document.createElement("matt-frame");
    document.body.append(element);

    element.setAttribute("dense", "");
    expect(element.dataset.dense).toBe("");
    element.removeAttribute("dense");
    expect(element.dataset.dense).toBeUndefined();
  });

  it("默认 variant/spacing 为 default", () => {
    const element = document.createElement("matt-frame");
    document.body.append(element);

    expect(element.dataset.variant).toBe("default");
    expect(element.dataset.spacing).toBe("default");
  });
});
