import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectionalTooltip, DirectionalTooltipProvider } from "../../index.js";

afterEach(cleanup);

describe("DirectionalTooltip", () => {
  it("聚焦或悬停触发器时按指定方向显示提示并支持 Escape 关闭", async () => {
    const user = userEvent.setup();
    render(
      <DirectionalTooltipProvider delay={0}>
        <DirectionalTooltip content="复制命令" side="top" delay={0}>
          <button type="button">复制</button>
        </DirectionalTooltip>
      </DirectionalTooltipProvider>,
    );

    expect(screen.queryByText("复制命令")).toBeNull();
    await user.hover(screen.getByRole("button", { name: "复制" }));
    expect(await screen.findByText("复制命令")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByText("复制命令")).toBeNull();
  });

  it("支持受控打开、反色变体与快捷键键帽标注", () => {
    render(
      <DirectionalTooltip open content="右侧说明" shortcut="⌘K" variant="inverted" side="right">
        <button type="button">信息</button>
      </DirectionalTooltip>,
    );

    const popup = screen.getByText("右侧说明").closest('[data-slot="directional-tooltip"]');
    expect(popup).toBeTruthy();
    expect(popup?.getAttribute("data-variant")).toBe("inverted");
    expect(screen.getByText("⌘K")).toBeTruthy();
  });

  it("非受控 defaultOpen 初始显示，Escape 关闭时回调 onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <DirectionalTooltip defaultOpen content="初始提示" onOpenChange={onOpenChange}>
        <button type="button">帮助</button>
      </DirectionalTooltip>,
    );

    expect(screen.getByText("初始提示")).toBeTruthy();
    screen.getByRole("button", { name: "帮助" }).focus();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByText("初始提示")).toBeNull();
  });

  it("受控模式下由外部 open 决定显示，交互只回调不自行切换", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <DirectionalTooltip open={false} delay={0} content="受控提示" onOpenChange={onOpenChange}>
        <button type="button">设置</button>
      </DirectionalTooltip>,
    );

    await user.hover(screen.getByRole("button", { name: "设置" }));
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(screen.queryByText("受控提示")).toBeNull();
  });
});
