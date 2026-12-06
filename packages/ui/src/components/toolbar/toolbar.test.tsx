/** Toolbar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toolbar } from "../../index.js";

afterEach(cleanup);

describe("Toolbar", () => {
  it("渲染 toolbar 语义、分组按钮并触发对应点击回调", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<() => void>();
    render(
      <Toolbar
        groups={[
          [{ id: "save", label: "保存", onClick: onSave }],
          [{ id: "share", label: "分享" }],
        ]}
      />,
    );

    expect(screen.getByRole("toolbar")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "分享" })).toBeTruthy();
  });

  it("方向键在工具条按钮之间移动焦点", async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        groups={[
          [
            { id: "save", label: "保存" },
            { id: "share", label: "分享" },
          ],
        ]}
      />,
    );

    screen.getByRole("button", { name: "保存" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "分享" }));
  });
});
