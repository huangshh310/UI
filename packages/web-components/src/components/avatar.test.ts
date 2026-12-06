/** MattAvatar 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattAvatar } from "../index.js";

void MattAvatar;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-avatar", () => {
  it("接管 light DOM fallback，并按 name 暴露 img role 与缩写", () => {
    const element = document.createElement("matt-avatar");
    element.setAttribute("name", "Ada Lovelace");
    element.innerHTML = "<span data-fallback>AL</span>";
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.getAttribute("role")).toBe("img");
    expect(element.getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(element.querySelector("[data-fallback]")?.textContent).toBe("AL");
  });

  it("客户端空 host 会补全姓名缩写；src 加载失败时保留 fallback", () => {
    const element = document.createElement("matt-avatar");
    element.setAttribute("name", "Matt Chen");
    element.setAttribute("src", "/missing.png");
    document.body.append(element);
    const image = element.querySelector("img");
    const fallback = element.querySelector("[data-fallback]");

    expect(fallback?.textContent).toBe("MC");
    image?.dispatchEvent(new Event("error"));
    expect(image?.hasAttribute("hidden")).toBe(true);
    expect(fallback?.hasAttribute("hidden")).toBe(false);
  });
});
