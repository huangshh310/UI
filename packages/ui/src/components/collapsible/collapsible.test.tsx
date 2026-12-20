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

  it("受控模式由外部 open 决定展开，并透传根节点 className 与 style", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const view = render(
      <Collapsible
        trigger="详情"
        open={false}
        onOpenChange={onOpenChange}
        className="custom-root"
        style={{ maxWidth: 320 }}
      >
        <p>受控内容</p>
      </Collapsible>,
    );
    await user.click(screen.getByRole("button", { name: "详情" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByText("受控内容")).toBeNull();
    view.rerender(
      <Collapsible trigger="详情" open onOpenChange={onOpenChange} className="custom-root">
        <p>受控内容</p>
      </Collapsible>,
    );
    expect(screen.getByText("受控内容")).toBeTruthy();
    const root = view.container.querySelector<HTMLElement>('[data-slot="collapsible"]');
    expect(root?.className).toContain("custom-root");
  });

  it("disabled 时不响应点击", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Collapsible trigger="禁用项" disabled onOpenChange={onOpenChange}>
        <p>隐藏内容</p>
      </Collapsible>,
    );
    await user.click(screen.getByRole("button", { name: "禁用项" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByText("隐藏内容")).toBeNull();
  });
});
