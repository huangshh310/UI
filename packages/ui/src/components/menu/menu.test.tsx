/** Menu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menu } from "../../index.js";

afterEach(cleanup);

describe("Menu", () => {
  it("点击触发器打开动作菜单，选择项目后执行回调", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <Menu
        triggerLabel="文件"
        items={[{ id: "save", label: "保存", shortcut: "⌘S", onSelect }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "文件" }));
    await user.click(await screen.findByRole("menuitem", { name: /保存/ }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
