/**
 * Dialog 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "../../index.js";

afterEach(cleanup);

describe("Dialog", () => {
  it("触发打开具名对话框，Escape 与关闭按钮可关闭", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Dialog
        trigger={<button type="button">打开设置</button>}
        title="工作区设置"
        description="修改后立即生效。"
        onOpenChange={onOpenChange}
      >
        <p>设置内容</p>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "打开设置" }));
    expect(screen.getByRole("dialog", { name: "工作区设置" })).toBeTruthy();
    expect(screen.getByText("修改后立即生效。")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("受控模式由 open 决定显示，关闭按钮名称可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <Dialog open title="Workspace" labels={{ close: "Close dialog" }} onOpenChange={onOpenChange}>
        <p>content</p>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("dialog", { name: "Workspace" })).toBeTruthy();

    rerender(
      <Dialog open={false} title="Workspace" onOpenChange={onOpenChange}>
        <p>content</p>
      </Dialog>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
