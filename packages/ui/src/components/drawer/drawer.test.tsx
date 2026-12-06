/** Drawer 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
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
});
