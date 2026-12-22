import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppShellFlat, type AppShellFlatData } from "../../index.js";

const DATA: AppShellFlatData = {
  workspace: { name: "Metric Ops" },
  navItems: [
    { id: "chat", label: "新建对话" },
    { id: "files", label: "文件夹" },
  ],
};

describe("AppShellFlat", () => {
  it("以 flat 形态渲染三栏外壳并支持顶栏动作与导航切换", async () => {
    const user = userEvent.setup();
    const onShare = vi.fn<() => void>();
    const onNavChange = vi.fn<(id: string) => void>();

    const { container } = render(
      <AppShellFlat data={DATA} onShare={onShare} onNavChange={onNavChange}>
        <div>平铺内容</div>
      </AppShellFlat>,
    );

    expect(container.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "flat",
    );
    expect(screen.getByText("平铺内容")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "分享" }));
    expect(onShare).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "文件夹" }));
    expect(onNavChange).toHaveBeenCalledWith("files");
  });
});
