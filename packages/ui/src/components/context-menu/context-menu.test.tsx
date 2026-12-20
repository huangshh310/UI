/** ContextMenu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenu } from "../../index.js";

afterEach(cleanup);

describe("ContextMenu", () => {
  it("右键触发区域打开上下文菜单并执行动作", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <ContextMenu items={[{ id: "rename", label: "重命名", onSelect }]}>
        <div>项目文件</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("项目文件"));
    await user.click(await screen.findByRole("menuitem", { name: "重命名" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("支持分组分隔线、图标与勾选状态项", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn<() => void>();
    render(
      <ContextMenu
        items={[
          { id: "grid", label: "显示参考网格", checked: true, onSelect: onToggle },
          { id: "delete", label: "删除图层", dividerBefore: true, destructive: true },
        ]}
      >
        <div>画布区域</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("画布区域"));
    const gridItem = await screen.findByRole("menuitem", { name: "显示参考网格" });
    expect(gridItem.getAttribute("data-checked")).toBe("true");
    expect(screen.getByRole("separator")).toBeTruthy();

    await user.click(gridItem);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("支持按右键命中目标动态生成菜单项与标题", async () => {
    const user = userEvent.setup();
    const actions: string[] = [];

    render(
      <ContextMenu
        surface="clean"
        title={(target) => (target?.closest("[data-file]") ? "文件操作" : "空间操作")}
        items={(target) => {
          const row = target?.closest<HTMLElement>("[data-file]");
          if (row) {
            return [
              {
                id: "open",
                label: `打开 ${row.dataset.file}`,
                onSelect: () => actions.push(`open:${row.dataset.file}`),
              },
            ];
          }
          return [
            {
              id: "new",
              label: "新建文件",
              onSelect: () => actions.push("new"),
            },
          ];
        }}
      >
        <div>
          <div data-file="export.ts">export.ts</div>
          <div data-testid="blank-space">空白区域</div>
        </div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("export.ts"));
    const popup = await screen.findByRole("menu");
    expect(popup.getAttribute("data-surface")).toBe("clean");
    expect(screen.getByText("文件操作")).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "打开 export.ts" }));
    expect(actions).toEqual(["open:export.ts"]);

    fireEvent.contextMenu(screen.getByTestId("blank-space"));
    expect(await screen.findByText("空间操作")).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "新建文件" }));
    expect(actions).toEqual(["open:export.ts", "new"]);
  });

  it("支持子菜单、复选与单选组节点", async () => {
    const user = userEvent.setup();
    const changes: string[] = [];

    render(
      <ContextMenu
        surface="classic"
        items={[
          {
            id: "move",
            label: "移动到",
            children: [
              {
                type: "radio-group",
                id: "folder",
                defaultValue: "agents",
                closeOnClick: true,
                onValueChange: (val) => changes.push(`folder:${val}`),
                items: [
                  { id: "evals", label: "评测集", radioValue: "evals" },
                  { id: "agents", label: "智能体", radioValue: "agents" },
                ],
              },
            ],
          },
          {
            type: "checkbox",
            id: "pin",
            label: "置顶显示",
            defaultChecked: false,
            keepOpen: true,
            onCheckedChange: (checked) => changes.push(`pin:${String(checked)}`),
          },
        ]}
      >
        <div>文件列表</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("文件列表"));
    const popup = await screen.findByRole("menu");
    expect(popup.getAttribute("data-surface")).toBe("classic");

    const pin = screen.getByRole("menuitemcheckbox", { name: "置顶显示" });
    await user.click(pin);
    expect(changes).toEqual(["pin:true"]);

    await user.hover(screen.getByRole("menuitem", { name: /移动到/ }));
    const evals = await screen.findByRole("menuitemradio", { name: "评测集" }, { timeout: 2000 });
    fireEvent.click(evals);
    expect(changes).toEqual(["pin:true", "folder:evals"]);
  });

  it("支持受控 open / onOpenChange、disabled、空态 labels 覆盖与原生属性透传", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <ContextMenu
        open={false}
        onOpenChange={onOpenChange}
        items={[]}
        labels={{ menuAriaLabel: "文件上下文", empty: "当前没有可执行动作" }}
        data-testid="custom-ctx-popup"
        style={{ minWidth: 220 }}
      >
        <div>空目标</div>
      </ContextMenu>,
    );

    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.contextMenu(screen.getByText("空目标"));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <ContextMenu
        open
        onOpenChange={onOpenChange}
        items={[]}
        labels={{ menuAriaLabel: "文件上下文", empty: "当前没有可执行动作" }}
        data-testid="custom-ctx-popup"
        style={{ minWidth: 220 }}
      >
        <div>空目标</div>
      </ContextMenu>,
    );

    const popup = await screen.findByTestId("custom-ctx-popup");
    expect(popup.getAttribute("aria-label")).toBe("文件上下文");
    expect(popup.style.minWidth).toBe("220px");
    expect(screen.getByText("当前没有可执行动作")).toBeTruthy();

    cleanup();
    render(
      <ContextMenu disabled items={[{ id: "copy", label: "复制" }]}>
        <div>已禁用目标</div>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("已禁用目标"));
    expect(screen.queryByRole("menuitem", { name: "复制" })).toBeNull();
  });
});
