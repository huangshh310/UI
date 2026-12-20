/**
 * Tooltip 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "../../index.js";

afterEach(cleanup);

describe("Tooltip", () => {
  it("受控打开时渲染提示内容并透传 className", () => {
    render(
      <Tooltip
        open
        trigger={<button type="button">保存</button>}
        content="保存当前文档"
        className="custom-tip"
      />,
    );

    expect(screen.getByRole("button", { name: "保存" })).toBeTruthy();
    const popup = screen.getByText("保存当前文档").closest('[data-slot="tooltip"]');
    expect(popup?.className).toContain("custom-tip");
  });

  it("非受控：悬停触发器后打开并回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Tooltip
        delay={0}
        onOpenChange={onOpenChange}
        trigger={<button type="button">分享</button>}
        content="复制分享链接"
      />,
    );

    expect(screen.queryByText("复制分享链接")).toBeNull();
    await user.hover(screen.getByRole("button", { name: "分享" }));
    await waitFor(() => expect(screen.getByText("复制分享链接")).toBeTruthy());
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("键盘聚焦触发器后打开提示", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip delay={0} trigger={<button type="button">删除</button>} content="移到回收站" />,
    );

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "删除" }));
    await waitFor(() => expect(screen.getByText("移到回收站")).toBeTruthy());
  });

  it("受控关闭时悬停只回调不打开", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Tooltip
        open={false}
        delay={0}
        onOpenChange={onOpenChange}
        trigger={<button type="button">导出</button>}
        content="导出为 PDF"
      />,
    );

    await user.hover(screen.getByRole("button", { name: "导出" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(screen.queryByText("导出为 PDF")).toBeNull();
  });
});
