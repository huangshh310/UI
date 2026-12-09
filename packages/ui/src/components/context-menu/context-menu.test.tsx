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
});
