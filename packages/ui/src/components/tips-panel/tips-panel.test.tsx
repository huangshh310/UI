import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TipsPanel } from "../../index.js";
import type { TipsPanelItem } from "../../index.js";

afterEach(cleanup);

const TIPS: TipsPanelItem[] = [
  { id: "shortcut", title: "用 ⌘K 唤起命令", description: "任何页面都能搜索组件与文档。" },
  { id: "density", title: "切换到紧凑密度", description: "目录页可一次看到更多组件。" },
];

describe("TipsPanel", () => {
  it("渲染三列提示网格与完成计数", () => {
    render(<TipsPanel tips={TIPS} description="基于你的使用习惯生成。" />);

    expect(screen.getByRole("region", { name: /小提示/ })).toBeTruthy();
    expect(screen.getByText("0 / 2 已完成")).toBeTruthy();
    expect(screen.getByText("用 ⌘K 唤起命令")).toBeTruthy();
    expect(screen.getByRole("group", { name: "提示列表" })).toBeTruthy();
  });

  it("执行提示动作后转为完成态：绿色对勾、文字变淡、计数 +1", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<(id: string) => void>();

    render(<TipsPanel tips={TIPS} onAction={onAction} />);
    await user.click(screen.getAllByRole("button", { name: "试一下" })[0]!);

    expect(onAction).toHaveBeenCalledWith("shortcut");
    expect(screen.getByText("1 / 2 已完成")).toBeTruthy();

    const doneButton = screen.getAllByRole("button", { name: "已完成" })[0]!;
    expect(doneButton.hasAttribute("disabled")).toBe(true);
    const cell = doneButton.closest('[data-slot="tips-panel-item"]');
    expect(cell?.getAttribute("data-done")).toBe("true");
    expect(cell?.querySelector("p")?.className).toContain("opacity-45");
  });

  it("全部完成后标题区出现绿色徽章", async () => {
    const user = userEvent.setup();
    render(<TipsPanel tips={TIPS} />);

    expect(screen.queryByText("全部完成")).toBeNull();
    await user.click(screen.getAllByRole("button", { name: "试一下" })[0]!);
    await user.click(screen.getAllByRole("button", { name: "试一下" })[0]!);
    expect(screen.getByText("全部完成")).toBeTruthy();
    expect(screen.getByText("2 / 2 已完成")).toBeTruthy();
  });

  it("primary 色调动作渲染为黑底按钮，关闭按钮触发 onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn<() => void>();

    render(
      <TipsPanel
        tips={[
          {
            id: "plans",
            title: "查看套餐",
            description: "解锁更多席位。",
            actionLabel: "查看套餐",
            actionTone: "primary",
          },
        ]}
        onClose={onClose}
      />,
    );
    expect(screen.getByRole("button", { name: "查看套餐" }).className).toContain("bg-primary");

    await user.click(screen.getByRole("button", { name: "不再显示" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
