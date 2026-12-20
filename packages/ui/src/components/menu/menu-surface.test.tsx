import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menu } from "../../index.js";

afterEach(cleanup);

const openMenu = async (user: UserEvent, label = "文件") => {
  await user.click(screen.getByRole("button", { name: label }));
  return screen.findByRole("menu");
};

describe("Menu surface 与受控行为", () => {
  it("支持 clean 与 classic 双表面、顶部标题、自定义 header、富文本描述与空态", async () => {
    const user = userEvent.setup();
    render(
      <Menu
        labels={{ trigger: "账号" }}
        surface="clean"
        title="工作区"
        header={<div>lin@matt.dev</div>}
        items={[
          {
            id: "profile",
            label: "个人资料",
            description: "头像、显示名称与语言设置",
            shortcut: "⌘,",
          },
        ]}
      />,
    );

    const popup = await openMenu(user, "账号");
    expect(popup.getAttribute("data-surface")).toBe("clean");
    expect(within(popup).getByText("lin@matt.dev")).toBeTruthy();
    expect(within(popup).getByText("工作区")).toBeTruthy();
    expect(within(popup).getByText("头像、显示名称与语言设置")).toBeTruthy();

    await user.keyboard("{Escape}");

    render(
      <Menu labels={{ trigger: "空菜单" }} surface="classic" empty="暂无可执行操作" items={[]} />,
    );
    const emptyPopup = await openMenu(user, "空菜单");
    expect(emptyPopup.getAttribute("data-surface")).toBe("classic");
    expect(within(emptyPopup).getByText("暂无可执行操作")).toBeTruthy();
  });

  it("支持 keepOpen 复选开关与 closeOnClick 单选组", async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    render(
      <Menu
        labels={{ trigger: "排序与通知" }}
        surface="clean"
        items={[
          {
            type: "checkbox",
            id: "notify",
            label: "完成后通知",
            defaultChecked: false,
            keepOpen: true,
            onCheckedChange: (checked) => events.push(`notify:${String(checked)}`),
          },
          {
            type: "radio-group",
            id: "sort",
            defaultValue: "newest",
            closeOnClick: true,
            onValueChange: (val) => events.push(`sort:${val}`),
            items: [
              { id: "newest", label: "最新优先", radioValue: "newest" },
              { id: "name", label: "按名称", radioValue: "name" },
            ],
          },
        ]}
      />,
    );

    await openMenu(user, "排序与通知");
    const checkbox = screen.getByRole("menuitemcheckbox", { name: "完成后通知" });
    await user.click(checkbox);
    expect(events).toEqual(["notify:true"]);
    expect(screen.getByRole("menu")).toBeTruthy();

    const byName = screen.getByRole("menuitemradio", { name: "按名称" });
    await user.click(byName);
    expect(events).toEqual(["notify:true", "sort:name"]);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("默认触发按钮使用 labels.trigger 默认文案，可经 labels 覆盖", () => {
    const { rerender } = render(<Menu items={[{ id: "a", label: "动作" }]} />);
    expect(screen.getByRole("button", { name: "打开菜单" })).toBeTruthy();
    rerender(<Menu labels={{ trigger: "Open menu" }} items={[{ id: "a", label: "动作" }]} />);
    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
  });

  it("受控 open 由外部决定开合并通过 onOpenChange 通知", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <Menu
        open={false}
        onOpenChange={onOpenChange}
        labels={{ trigger: "文件" }}
        items={[{ id: "save", label: "保存" }]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "文件" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(screen.queryByRole("menu")).toBeNull();
    rerender(
      <Menu
        open
        onOpenChange={onOpenChange}
        labels={{ trigger: "文件" }}
        items={[{ id: "save", label: "保存" }]}
        style={{ minWidth: 240 }}
      />,
    );
    const popup = await screen.findByRole("menu");
    expect(popup.style.minWidth).toBe("240px");
  });
});
