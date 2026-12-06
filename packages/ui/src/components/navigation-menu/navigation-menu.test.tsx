/** NavigationMenu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { NavigationMenu } from "../../index.js";

afterEach(cleanup);

describe("NavigationMenu", () => {
  it("打开分组面板并展示分组导航链接", async () => {
    const user = userEvent.setup();
    render(
      <NavigationMenu
        items={[
          { id: "home", label: "首页", href: "/", active: true },
          {
            id: "docs",
            label: "文档",
            links: [
              { id: "components", label: "组件", href: "/components", description: "浏览组件" },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByRole("navigation")).toBeTruthy();
    expect(screen.getByRole("link", { name: "首页" })).toHaveProperty(
      "href",
      "http://localhost:3000/",
    );
    await user.click(screen.getByRole("button", { name: /文档/ }));
    expect((await screen.findAllByRole("link", { name: /组件/ })).length).toBeGreaterThan(0);
  });
});
