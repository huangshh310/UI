import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TipsPanel, type TipsPanelItem } from "../../index.js";

afterEach(cleanup);

const TIPS: TipsPanelItem[] = [
  { id: "shortcut", title: "用 ⌘K 唤起命令", description: "任何页面都能搜索组件与文档。" },
  { id: "density", title: "切换到紧凑密度", description: "目录页可一次看到更多组件。" },
];

interface OnboardingResponse {
  tasks: { key: string; heading: string; summary: string; cta: string; completed: boolean }[];
}

describe("TipsPanel", () => {
  it("渲染使用者提供的数据与完成计数", () => {
    render(<TipsPanel data={TIPS} description="基于你的使用习惯生成。" />);

    expect(screen.getByRole("article", { name: "小提示" })).toBeTruthy();
    expect(screen.getByText("0 / 2 已完成")).toBeTruthy();
    expect(screen.getByText("用 ⌘K 唤起命令")).toBeTruthy();
    expect(screen.getByRole("group", { name: "提示列表" })).toBeTruthy();
  });

  it("通过 adapter 把自有接口结构转换为 TipsPanelItem 列表", () => {
    const response: OnboardingResponse = {
      tasks: [
        {
          key: "invite",
          heading: "邀请成员",
          summary: "在同一工作区协同评审。",
          cta: "去邀请",
          completed: true,
        },
        {
          key: "webhook",
          heading: "配置通知",
          summary: "状态变化实时同步到群组。",
          cta: "立即配置",
          completed: false,
        },
      ],
    };

    render(
      <TipsPanel
        data={response}
        adapter={(source: OnboardingResponse) =>
          source.tasks.map((task) => ({
            id: task.key,
            title: task.heading,
            description: task.summary,
            actionLabel: task.cta,
            done: task.completed,
          }))
        }
      />,
    );

    expect(screen.getByText("1 / 2 已完成")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即配置" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "已完成" }).hasAttribute("disabled")).toBe(true);
  });

  it("执行提示动作后转为完成态、回传载荷并在全部完成时显示徽章", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<(id: string, item: TipsPanelItem) => void>();

    render(<TipsPanel data={TIPS} onAction={onAction} />);
    await user.click(screen.getAllByRole("button", { name: "试一下" })[0]!);

    expect(onAction).toHaveBeenCalledWith("shortcut", TIPS[0]);
    expect(screen.getByText("1 / 2 已完成")).toBeTruthy();

    const doneButton = screen.getAllByRole("button", { name: "已完成" })[0]!;
    expect(doneButton.hasAttribute("disabled")).toBe(true);
    const cell = doneButton.closest('[data-slot="tips-panel-item"]');
    expect(cell?.getAttribute("data-done")).toBe("true");
    expect(cell?.querySelector("p")?.className).toContain("line-through");

    expect(screen.queryByText("全部完成")).toBeNull();
    await user.click(screen.getAllByRole("button", { name: "试一下" })[0]!);
    expect(screen.getByText("全部完成")).toBeTruthy();
    expect(screen.getByText("2 / 2 已完成")).toBeTruthy();
  });

  it("支持受控 doneIds 与非受控 defaultDoneIds 模式", async () => {
    const user = userEvent.setup();
    const onDoneIdsChange = vi.fn<(ids: string[]) => void>();

    const { rerender } = render(
      <TipsPanel data={TIPS} defaultDoneIds={["shortcut"]} onDoneIdsChange={onDoneIdsChange} />,
    );
    expect(screen.getByText("1 / 2 已完成")).toBeTruthy();

    rerender(<TipsPanel data={TIPS} doneIds={["shortcut"]} onDoneIdsChange={onDoneIdsChange} />);
    await user.click(screen.getByRole("button", { name: "试一下" }));
    expect(onDoneIdsChange).toHaveBeenCalledWith(["shortcut", "density"]);
    expect(screen.getByText("1 / 2 已完成")).toBeTruthy();

    rerender(
      <TipsPanel data={TIPS} doneIds={["shortcut", "density"]} onDoneIdsChange={onDoneIdsChange} />,
    );
    expect(screen.getByText("2 / 2 已完成")).toBeTruthy();
  });

  it("支持空态、加载态与错误态，标题保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <TipsPanel title="上手引导" labels={{ empty: "暂无可展示提示" }} />,
    );
    expect(screen.getByRole("article", { name: "上手引导" })).toBeTruthy();
    expect(screen.getByText("暂无可展示提示")).toBeTruthy();

    rerender(<TipsPanel title="上手引导" status="loading" />);
    expect(screen.getByRole("article", { name: "上手引导" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <TipsPanel
        title="上手引导"
        status="error"
        error="无法获取引导列表"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法获取引导列表");
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 labels 覆盖、primary 色调动作与可选 onClose 入口", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn<() => void>();

    render(
      <TipsPanel
        data={[
          {
            id: "plans",
            title: "查看套餐",
            description: "解锁更多席位。",
            actionTone: "primary",
          },
        ]}
        labels={{
          title: "Quick tips",
          defaultAction: "Try now",
          done: "Done",
          allDone: "All set",
          progress: (done, total) => `${done} of ${total} done`,
          list: "Onboarding checklist",
          dismiss: "Hide tips",
        }}
        onClose={onClose}
      />,
    );

    expect(screen.getByRole("article", { name: "Quick tips" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Onboarding checklist" })).toBeTruthy();
    const primaryBtn = screen.getByRole("button", { name: "Try now" });
    expect(primaryBtn.className).toContain("bg-primary");
    await user.click(primaryBtn);
    expect(screen.getByText("All set")).toBeTruthy();
    expect(screen.getByText("1 of 1 done")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Hide tips" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
