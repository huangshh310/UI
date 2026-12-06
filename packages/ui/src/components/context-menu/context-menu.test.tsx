/** ContextMenu 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenu } from "../../index.js";

afterEach(cleanup);

describe("ContextMenu", () => {
  it("右键触发区域打开上下文菜单并执行动作", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<() => void>();
    render(
      <ContextMenu items={[{ id: "rename", label: "重命名", onSelect }]}>
        <div>项目文件</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("项目文件"));
    await user.click(await screen.findByRole("menuitem", { name: "重命名" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
