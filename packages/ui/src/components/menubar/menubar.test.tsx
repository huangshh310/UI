/** Menubar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menubar } from "../../index.js";

afterEach(cleanup);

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
});
