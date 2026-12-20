/** Drawer 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Drawer } from "../../index.js";

afterEach(cleanup);

describe("Drawer", () => {
  it("点击触发器打开底部抽屉，关闭按钮关闭", async () => {
    const user = userEvent.setup();
    render(
      <Drawer trigger={<button type="button">打开设置</button>} title="抽屉设置">
        <p>抽屉内容</p>
      </Drawer>,
    );

    await user.click(screen.getByRole("button", { name: "打开设置" }));
    expect(await screen.findByText("抽屉设置")).toBeTruthy();
    expect(screen.getByText("抽屉内容")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "关闭抽屉" }));
    expect(screen.queryByText("抽屉设置")).toBeNull();
  });

  it("受控模式下关闭按钮只回调 onOpenChange，由外部 open 决定显隐", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Drawer open title="受控抽屉" onOpenChange={onOpenChange}>
        <p>内容</p>
      </Drawer>,
    );

    await user.click(screen.getByRole("button", { name: "关闭抽屉" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByText("受控抽屉")).toBeTruthy();
  });

  it("defaultOpen 初始打开，关闭按钮名称可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    render(<Drawer defaultOpen title="Settings" labels={{ close: "Close drawer" }} />);

    expect(screen.getByText("Settings")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(screen.queryByText("Settings")).toBeNull();
  });
});
