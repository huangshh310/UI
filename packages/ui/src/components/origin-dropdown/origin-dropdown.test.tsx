/** OriginDropdown 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OriginDropdown } from "../../index.js";

afterEach(cleanup);

describe("OriginDropdown", () => {
  it("展开菜单、触发动作项回调并切换复选项", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn<() => void>();
    const onToggleGrid = vi.fn<(checked: boolean) => void>();

    render(
      <OriginDropdown
        labels={{ trigger: "更多操作" }}
        items={[
          {
            kind: "group",
            label: "工作区",
            items: [
              {
                kind: "action",
                id: "rename",
                label: "重命名",
                description: "修改项目标识",
                shortcut: "⌘R",
                onSelect: onRename,
              },
              {
                kind: "checkbox",
                id: "grid",
                label: "显示对齐网格",
                checked: false,
                onCheckedChange: onToggleGrid,
              },
            ],
          },
          { kind: "separator" },
          {
            kind: "action",
            id: "delete",
            label: "删除项目",
            tone: "destructive",
            onSelect: () => {},
          },
          { kind: "action", id: "archive", label: "归档项目" },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "更多操作" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("menu")).toBeTruthy();
    // 未提供 onSelect 的动作项没有业务出口，不渲染
    expect(screen.queryByRole("menuitem", { name: /归档项目/ })).toBeNull();

    await user.click(screen.getByRole("menuitem", { name: /重命名/ }));
    expect(onRename).toHaveBeenCalledTimes(1);

    trigger.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /显示对齐网格/ }));
    expect(onToggleGrid).toHaveBeenCalledWith(true);
  });

  it("支持受控模式、compact 尺寸、badge 与 signal 语义项", () => {
    render(
      <OriginDropdown
        open
        size="sm"
        triggerVariant="subtle"
        items={[
          {
            kind: "action",
            id: "upgrade",
            label: "升级计划",
            badge: "PRO",
            tone: "signal",
            onSelect: () => {},
          },
        ]}
      />,
    );

    const menu = screen.getByRole("menu");
    expect(menu.getAttribute("data-size")).toBe("sm");
    expect(screen.getByText("PRO")).toBeTruthy();
  });

  it("非受控 defaultOpen 打开后可关闭并回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <OriginDropdown
        defaultOpen
        onOpenChange={onOpenChange}
        items={[{ kind: "action", id: "copy", label: "复制链接", onSelect: () => {} }]}
      />,
    );
    expect(screen.getByRole("menu")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("没有可用条目时展示空态，文案经 labels 覆盖", () => {
    render(
      <OriginDropdown
        open
        labels={{ trigger: "Actions", empty: "No actions" }}
        items={[{ kind: "action", id: "noop", label: "无回调" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Actions" })).toBeTruthy();
    expect(screen.getByText("No actions")).toBeTruthy();
  });
});
