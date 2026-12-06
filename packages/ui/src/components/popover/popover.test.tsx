/**
 * Popover 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Popover } from "../../index.js";

afterEach(cleanup);

describe("Popover", () => {
  it("点击触发器打开弹层，Escape 关闭并回调打开状态", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Popover
        trigger={<button type="button">查看详情</button>}
        label="部署详情"
        onOpenChange={onOpenChange}
      >
        <p>最近部署于 5 分钟前</p>
      </Popover>,
    );

    await user.click(screen.getByRole("button", { name: "查看详情" }));
    expect(screen.getByRole("dialog", { name: "部署详情" })).toBeTruthy();
    expect(screen.getByText("最近部署于 5 分钟前")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
