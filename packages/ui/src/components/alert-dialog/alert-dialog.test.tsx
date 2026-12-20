/**
 * AlertDialog 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertDialog } from "../../index.js";

afterEach(cleanup);

describe("AlertDialog", () => {
  it("触发后展示确认决策，确认与取消分别回调并关闭", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<() => void>();
    const onCancel = vi.fn<() => void>();
    render(
      <AlertDialog
        trigger={<button type="button">删除项目</button>}
        title="永久删除项目？"
        description="删除后无法恢复。"
        labels={{ confirm: "永久删除", cancel: "保留项目" }}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    await user.click(screen.getByRole("button", { name: "删除项目" }));
    expect(screen.getByRole("alertdialog", { name: "永久删除项目？" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "永久删除" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "删除项目" }));
    await user.click(screen.getByRole("button", { name: "保留项目" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("受控 open：确认只经 onOpenChange 上报，confirmLoading 禁用确认按钮", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const onConfirm = vi.fn<() => void>();
    const { rerender } = render(
      <AlertDialog open onOpenChange={onOpenChange} title="发布到生产？" onConfirm={onConfirm} />,
    );
    expect(screen.getByRole("button", { name: "取消" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "确认" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);

    rerender(<AlertDialog open confirmLoading title="发布到生产？" onConfirm={onConfirm} />);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect((screen.getByRole("button", { name: "确认" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
