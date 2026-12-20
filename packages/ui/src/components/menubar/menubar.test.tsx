/** Menubar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menubar } from "../../index.js";

afterEach(cleanup);

const MENUS = [
  { id: "file", label: "文件", items: [{ id: "save", label: "保存", shortcut: "⌘S" }] },
  { id: "edit", label: "编辑", items: [{ id: "copy", label: "复制", shortcut: "⌘C" }] },
  { id: "view", label: "视图", items: [{ id: "zoom", label: "缩放" }] },
];

describe("Menubar", () => {
  it("渲染菜单条并允许打开顶层菜单选择动作", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <Menubar
        menus={[
          { id: "file", label: "文件", items: [{ id: "save", label: "保存", onSelect }] },
          { id: "edit", label: "编辑", items: [{ id: "copy", label: "复制" }] },
        ]}
      />,
    );

    expect(screen.getByRole("menubar")).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "文件" }));
    await user.click(await screen.findByRole("menuitem", { name: "保存" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("ArrowRight 在已打开的菜单间漫游切换到相邻菜单", async () => {
    const user = userEvent.setup();
    render(<Menubar menus={MENUS} />);

    await user.click(screen.getByRole("menuitem", { name: "文件" }));
    expect(await screen.findByRole("menuitem", { name: /保存/ })).toBeTruthy();

    // 右向漫游：文件 → 编辑 → 视图
    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: /保存/ })).toBeNull();
      expect(screen.getByRole("menuitem", { name: /复制/ })).toBeTruthy();
    });

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: /复制/ })).toBeNull();
      expect(screen.getByRole("menuitem", { name: "缩放" })).toBeTruthy();
    });
  });

  it("键盘聚焦菜单触发器时，打开的菜单跟随焦点切换", async () => {
    // jsdom 无法复现浮动层 hover 交互链（pointer 轨迹 + 原生 mouseenter 侦听），
    // hover 跟随行为已在真实浏览器（WebKit）中手工验证：打开「文件」后悬停「编辑」即切换。
    // 这里验证同一底层的 focus-follow 路径：焦点落在相邻触发器时菜单随之切换。
    const user = userEvent.setup();
    render(<Menubar menus={MENUS} />);

    await user.click(screen.getByRole("menuitem", { name: "文件" }));
    expect(await screen.findByRole("menuitem", { name: /保存/ })).toBeTruthy();

    screen.getByRole("menuitem", { name: "编辑" }).focus();
    await waitFor(
      () => {
        expect(screen.getByRole("menuitem", { name: /复制/ })).toBeTruthy();
      },
      { timeout: 2000 },
    );
    expect(screen.queryByRole("menuitem", { name: /保存/ })).toBeNull();
  });

  it("复用 Menu 渲染管线：复选、单选组、子菜单与分组在菜单条内工作", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    const onValueChange = vi.fn<(value: string) => void>();
    const onSelect = vi.fn<() => void>();
    render(
      <Menubar
        menus={[
          {
            id: "view",
            label: "视图",
            items: [
              {
                type: "checkbox",
                id: "grid",
                label: "显示网格",
                defaultChecked: true,
                onCheckedChange,
              },
              {
                type: "radio-group",
                id: "density",
                label: "密度",
                defaultValue: "cozy",
                onValueChange,
                items: [
                  { id: "cozy", label: "舒适", radioValue: "cozy" },
                  { id: "compact", label: "紧凑", radioValue: "compact" },
                ],
              },
              { type: "separator", id: "s" },
              {
                type: "group",
                id: "g",
                label: "面板",
                items: [
                  {
                    id: "more",
                    label: "更多面板",
                    children: [{ id: "terminal", label: "终端", onSelect }],
                  },
                ],
              },
            ],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("menuitem", { name: "视图" }));
    const checkbox = await screen.findByRole("menuitemcheckbox", { name: "显示网格" });
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    await user.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(false);

    await user.click(screen.getByRole("menuitemradio", { name: "紧凑" }));
    expect(onValueChange).toHaveBeenCalledWith("compact");

    expect(screen.getByText("面板")).toBeTruthy();
    await user.hover(screen.getByRole("menuitem", { name: /更多面板/ }));
    // 浮动嵌套菜单的 pointer 交互在 jsdom 中不可完整复现，改用 click 激活子菜单项
    fireEvent.click(await screen.findByRole("menuitem", { name: "终端" }, { timeout: 2000 }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("透传 aria-label、className 与 style，单个菜单可禁用", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <Menubar
        aria-label="编辑器菜单"
        className="w-full"
        style={{ maxWidth: 480 }}
        menus={[
          { id: "file", label: "文件", items: [{ id: "save", label: "保存" }] },
          {
            id: "edit",
            label: "编辑",
            disabled: true,
            items: [{ id: "copy", label: "复制", onSelect }],
          },
        ]}
      />,
    );
    const bar = screen.getByRole("menubar", { name: "编辑器菜单" });
    expect(bar.className).toContain("w-full");
    expect(bar.style.maxWidth).toBe("480px");
    await user.click(screen.getByRole("menuitem", { name: "编辑" }));
    expect(screen.queryByRole("menuitem", { name: "复制" })).toBeNull();
  });
});
