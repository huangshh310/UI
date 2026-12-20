/** Menu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menu } from "../../index.js";

afterEach(cleanup);

const openMenu = async (user: UserEvent, label = "文件") => {
  await user.click(screen.getByRole("button", { name: label }));
  return screen.findByRole("menu");
};

describe("Menu", () => {
  it("点击触发器打开动作菜单，选择项目后执行回调", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[{ id: "save", label: "保存", shortcut: "⌘S", onSelect }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "文件" }));
    await user.click(await screen.findByRole("menuitem", { name: /保存/ }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("渲染行首图标与快捷键提示", async () => {
    const user = userEvent.setup();
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[
          {
            id: "save",
            label: "保存",
            shortcut: "⌘S",
            icon: <svg data-testid="save-icon" />,
          },
        ]}
      />,
    );
    await openMenu(user);
    expect(screen.getByTestId("save-icon")).toBeTruthy();
    expect(screen.getByText("⌘S")).toBeTruthy();
  });

  it("渲染分组标签与分隔线", async () => {
    const user = userEvent.setup();
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[
          {
            type: "group",
            id: "g1",
            label: "最近使用",
            items: [{ id: "a", label: "报表.tsx" }],
          },
          { type: "separator", id: "s1" },
          { id: "close", label: "关闭" },
        ]}
      />,
    );
    const menu = await openMenu(user);
    expect(within(menu).getByText("最近使用")).toBeTruthy();
    expect(within(menu).getAllByRole("separator")).toHaveLength(1);
    expect(within(menu).getByRole("menuitem", { name: "报表.tsx" })).toBeTruthy();
  });

  it("复选项切换并触发 onCheckedChange，重复打开保持状态", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(
      <Menu
        labels={{ trigger: "视图" }}
        items={[
          {
            type: "checkbox",
            id: "minimap",
            label: "显示缩略图",
            defaultChecked: false,
            onCheckedChange,
          },
        ]}
      />,
    );

    await openMenu(user, "视图");
    const item = screen.getByRole("menuitemcheckbox", { name: "显示缩略图" });
    expect(item.getAttribute("aria-checked")).toBe("false");

    await user.click(item);
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    // 复选项默认不关闭菜单；关闭后重开状态保持
    await user.keyboard("{Escape}");
    await openMenu(user, "视图");
    expect(
      screen.getByRole("menuitemcheckbox", { name: "显示缩略图" }).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("受控复选项跟随外部 checked", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Menu
        labels={{ trigger: "视图" }}
        items={[{ type: "checkbox", id: "rb", label: "标尺", checked: true }]}
      />,
    );
    await openMenu(user, "视图");
    expect(
      screen.getByRole("menuitemcheckbox", { name: "标尺" }).getAttribute("aria-checked"),
    ).toBe("true");

    await user.keyboard("{Escape}");
    rerender(
      <Menu
        labels={{ trigger: "视图" }}
        items={[{ type: "checkbox", id: "rb", label: "标尺", checked: false }]}
      />,
    );
    await openMenu(user, "视图");
    expect(
      screen.getByRole("menuitemcheckbox", { name: "标尺" }).getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("单选组互斥选择并触发 onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <Menu
        labels={{ trigger: "主题" }}
        items={[
          {
            type: "radio-group",
            id: "theme",
            label: "主题",
            defaultValue: "light",
            onValueChange,
            items: [
              { id: "light", label: "浅色", radioValue: "light" },
              { id: "dark", label: "深色", radioValue: "dark" },
            ],
          },
        ]}
      />,
    );

    await openMenu(user, "主题");
    const light = screen.getByRole("menuitemradio", { name: "浅色" });
    const dark = screen.getByRole("menuitemradio", { name: "深色" });
    expect(light.getAttribute("aria-checked")).toBe("true");
    expect(dark.getAttribute("aria-checked")).toBe("false");

    await user.click(dark);
    expect(onValueChange).toHaveBeenCalledWith("dark");
    await waitFor(() => {
      expect(dark.getAttribute("aria-checked")).toBe("true");
      expect(light.getAttribute("aria-checked")).toBe("false");
    });
  });

  it("子菜单悬停打开并可点击其中动作项", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[
          {
            id: "share",
            label: "共享",
            children: [
              { id: "link", label: "复制链接", onSelect },
              { id: "invite", label: "邀请成员" },
            ],
          },
          { id: "rename", label: "重命名" },
        ]}
      />,
    );

    await openMenu(user);
    const trigger = screen.getByRole("menuitem", { name: /共享/ });
    await user.hover(trigger);
    const sub = await screen.findByRole("menuitem", { name: "复制链接" }, { timeout: 2000 });
    fireEvent.click(sub);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("子菜单触发器渲染右端 chevron", async () => {
    const user = userEvent.setup();
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[{ id: "share", label: "共享", children: [{ id: "x", label: "链接" }] }]}
      />,
    );
    await openMenu(user);
    const trigger = screen.getByRole("menuitem", { name: /共享/ });
    expect(trigger.querySelector("svg")).toBeTruthy();
  });

  it("超过两层的嵌套降级为普通项并发出警告", async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <Menu
        labels={{ trigger: "文件" }}
        items={[
          {
            id: "l1",
            label: "一层",
            children: [
              {
                id: "l2",
                label: "二层",
                children: [{ id: "l3", label: "三层动作" }],
              },
            ],
          },
        ]}
      />,
    );

    await openMenu(user);
    await user.hover(screen.getByRole("menuitem", { name: /一层/ }));
    const deep = await screen.findByRole("menuitem", { name: /二层/ }, { timeout: 2000 });
    // 二层已是允许的深层，其 children 不再展开：无 aria-haspopup 即未渲染为子菜单
    expect(deep.getAttribute("aria-haspopup")).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("无 type 字段的 legacy 项按动作项处理", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(<Menu labels={{ trigger: "操作" }} items={[{ id: "run", label: "运行", onSelect }]} />);
    await openMenu(user, "操作");
    await user.click(screen.getByRole("menuitem", { name: "运行" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
