/** Toolbar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toolbar, type ToolbarButtonItem } from "../../index.js";

afterEach(cleanup);

describe("Toolbar", () => {
  it("渲染具名 toolbar 语义、分组按钮并触发条目与工具条两级回调", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<() => void>();
    const onItemClick = vi.fn<(item: ToolbarButtonItem) => void>();
    render(
      <Toolbar
        aria-label="文档操作"
        onItemClick={onItemClick}
        groups={[
          [{ id: "save", label: "保存", onClick: onSave }],
          [{ id: "share", label: "分享" }],
        ]}
      />,
    );

    expect(screen.getByRole("toolbar", { name: "文档操作" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onItemClick).toHaveBeenLastCalledWith(expect.objectContaining({ id: "save" }));

    await user.click(screen.getByRole("button", { name: "分享" }));
    expect(onItemClick).toHaveBeenLastCalledWith(expect.objectContaining({ id: "share" }));
  });

  it("禁用条目不触发回调", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn<(item: ToolbarButtonItem) => void>();
    render(
      <Toolbar
        onItemClick={onItemClick}
        groups={[[{ id: "redo", label: "重做", disabled: true }]]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "重做" }));
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("方向键在工具条按钮之间移动焦点", async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        groups={[
          [
            { id: "save", label: "保存" },
            { id: "share", label: "分享" },
          ],
        ]}
      />,
    );

    screen.getByRole("button", { name: "保存" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "分享" }));
  });
});
