/** matt-avatar 的行为规约：图片可用前必须给出可识别的姓名回退。 */
import { describe, expect, it } from "vitest";
import { MattAvatar } from "../index.js";

void MattAvatar;

describe("matt-avatar", () => {
  it("没有可用图片时显示姓名缩写回退", () => {
    const element = document.createElement("matt-avatar") as MattAvatar;
    element.setAttribute("name", "Matt Chen");
    document.body.append(element);

    expect(element.shadowRoot?.textContent).toContain("MC");
    expect(element.shadowRoot?.querySelector("img")?.hasAttribute("hidden")).toBe(true);
    element.remove();
  });
});
