/**
 * Collapsible 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Collapsible } from "../../index.js";

afterEach(cleanup);

describe("Collapsible", () => {
  it("默认收起，点击触发器展开内容并回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Collapsible trigger={<span>高级选项</span>} onOpenChange={onOpenChange}>
        <p>高级设置内容</p>
      </Collapsible>,
    );

    expect(screen.queryByText("高级设置内容")).toBeNull();
    await user.click(screen.getByRole("button", { name: "高级选项" }));
    expect(screen.getByText("高级设置内容")).toBeTruthy();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });
});
