/** NavigationMenu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NavigationMenu,
  type NavigationMenuEntry,
  type NavigationMenuNavigateItem,
} from "../../index.js";

afterEach(cleanup);

const ITEMS: NavigationMenuEntry[] = [
  { id: "home", label: "首页", href: "/", active: true },
  {
    id: "docs",
    label: "文档",
    links: [
      { id: "components", label: "组件", href: "/components", description: "浏览组件" },
      { id: "legacy", label: "旧版", href: "/legacy", disabled: true },
    ],
  },
  { id: "blog", label: "博客", href: "javascript:alert(1)" },
];

describe("NavigationMenu", () => {
  it("打开分组面板并展示分组导航链接", async () => {
    const user = userEvent.setup();
    render(<NavigationMenu items={ITEMS} aria-label="主导航" />);

    expect(screen.getByRole("navigation", { name: "主导航" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "首页" })).toHaveProperty(
      "href",
      "http://localhost:3000/",
    );
    await user.click(screen.getByRole("button", { name: /文档/ }));
    expect((await screen.findAllByRole("link", { name: /组件/ })).length).toBeGreaterThan(0);
  });

  it("onNavigate 回调携带被点击项，调用 preventDefault 可接管跳转", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn<
      (item: NavigationMenuNavigateItem, event: { defaultPrevented: boolean }) => void
    >((_item, event) => (event as unknown as Event).preventDefault());
    render(<NavigationMenu items={ITEMS} onNavigate={onNavigate} />);

    await user.click(screen.getByRole("link", { name: "首页" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate.mock.calls[0]?.[0]).toMatchObject({ id: "home" });

    await user.click(screen.getByRole("button", { name: /文档/ }));
    await user.click((await screen.findAllByText("组件"))[0] as HTMLElement);
    expect(onNavigate.mock.calls[1]?.[0]).toMatchObject({ id: "components" });
  });

  it("禁用链接不触发 onNavigate，危险协议的 href 被拦截", async () => {
    const user = userEvent.setup();
    const onNavigate =
      vi.fn<(item: NavigationMenuNavigateItem, event: { defaultPrevented: boolean }) => void>();
    render(<NavigationMenu items={ITEMS} onNavigate={onNavigate} defaultValue="docs" />);

    const legacy = (await screen.findAllByText("旧版"))[0]?.closest("a");
    expect(legacy?.getAttribute("aria-disabled")).toBe("true");
    expect(legacy?.hasAttribute("href")).toBe(false);
    if (legacy) await user.click(legacy);
    expect(onNavigate).not.toHaveBeenCalled();

    expect(screen.getByText("博客").closest("a")?.getAttribute("href")).toBe("#");
  });

  it("受控 value 决定展开分组并通过 onValueChange 通知", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    const Controlled = () => {
      const [value, setValue] = useState<string | null>(null);
      return (
        <NavigationMenu
          items={ITEMS}
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
        />
      );
    };
    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: /文档/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger);
    expect(onValueChange).toHaveBeenCalledWith("docs");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });
});
