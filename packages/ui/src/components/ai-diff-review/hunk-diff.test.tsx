/**
 * HunkDiffReview 的行为规约。测试接缝：@matt-ui/ui 公开入口。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HunkDiffReview, type HunkDiffData, type HunkDiffVerdict } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: HunkDiffData = {
  title: "应用 Q3 退款规则",
  file: "src/billing/refunds.ts",
  hunks: [
    {
      id: "limits",
      scope: "LIMITS",
      oldStart: 12,
      newStart: 12,
      lines: [
        ["ctx", "export const LIMITS = {"],
        ["del", "  windowDays: 30,"],
        ["add", "  windowDays: 45,"],
        ["ctx", "  autoRefundMax: 150,"],
        ["del", "  approvalOver: 1000,"],
        ["add", "  approvalOver: 500,"],
        ["ctx", "}"],
      ],
    },
    {
      id: "approval",
      scope: "needsApproval(order)",
      oldStart: 42,
      newStart: 43,
      lines: [
        ["ctx", "function needsApproval(order: Order) {"],
        ["del", "  return order.total > 1000"],
        ["add", "  return order.total > LIMITS.approvalOver"],
        ["ctx", "}"],
      ],
    },
  ],
};

describe("HunkDiffReview", () => {
  it("完整渲染文件头、增删统计、变更块，并支持单块接受、拒绝、撤销与最终应用", async () => {
    const onApply = vi.fn<(verdicts: Record<string, HunkDiffVerdict>) => void>();
    const onOpenFile = vi.fn<(file: string) => void>();

    render(<HunkDiffReview data={SAMPLE_DATA} onApply={onApply} onOpenFile={onOpenFile} />);

    const root = screen.getByRole("article", { name: "变更块审阅" });
    expect(within(root).getByText("应用 Q3 退款规则")).toBeTruthy();
    expect(within(root).getByText("refunds.ts")).toBeTruthy();
    expect(within(root).getByText("+3")).toBeTruthy();
    expect(within(root).getByText("−3")).toBeTruthy();
    expect(within(root).getByText("剩余 2 / 2 项待审")).toBeTruthy();

    const firstCard = root.querySelector('[data-hunk-id="limits"]') as HTMLElement;
    await userEvent.click(within(firstCard).getByRole("button", { name: /接受/ }));
    expect(within(firstCard).getByText("已接受")).toBeTruthy();
    expect(within(root).getByText("剩余 1 / 2 项待审")).toBeTruthy();

    const secondCard = root.querySelector('[data-hunk-id="approval"]') as HTMLElement;
    await userEvent.click(within(secondCard).getByRole("button", { name: /拒绝/ }));
    expect(within(secondCard).getByText("已拒绝")).toBeTruthy();
    expect(within(root).getByText("+2")).toBeTruthy();
    expect(within(root).getByText("−2")).toBeTruthy();

    await userEvent.click(within(secondCard).getByRole("button", { name: "撤销" }));
    expect(within(root).getByText("剩余 1 / 2 项待审")).toBeTruthy();

    await userEvent.click(within(root).getByRole("button", { name: "全部接受" }));
    await userEvent.click(within(root).getByRole("button", { name: /应用 2 处变更/ }));
    expect(onApply).toHaveBeenCalledWith({ limits: "accepted", approval: "accepted" });
    expect(within(root).getByText("已应用到 refunds.ts")).toBeTruthy();

    await userEvent.click(within(root).getByRole("button", { name: /打开 refunds\.ts/ }));
    expect(onOpenFile).toHaveBeenCalledWith("src/billing/refunds.ts");
  });

  it("支持 Unified 与 Split 视图切换，以及流式 shown 写入状态与按钮禁用", async () => {
    const onViewChange = vi.fn<(view: "unified" | "split") => void>();
    const { rerender } = render(
      <HunkDiffReview data={SAMPLE_DATA} shown={4} onViewChange={onViewChange} />,
    );

    expect(screen.getByText("正在写入变更...")).toBeTruthy();
    expect((screen.getByRole("button", { name: "全部接受" }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    rerender(<HunkDiffReview data={SAMPLE_DATA} onViewChange={onViewChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "分栏" }));
    expect(onViewChange).toHaveBeenCalledWith("split");
    expect(screen.getByRole("article", { name: "变更块审阅" }).getAttribute("data-view")).toBe(
      "split",
    );
  });

  it("支持键盘快捷键 A / R / U / S 驱动审阅，并支持 adapter 与数据状态", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<HunkDiffReview data={SAMPLE_DATA} />);

    const root = screen.getByRole("article", { name: "变更块审阅" });
    root.focus();
    await userEvent.keyboard("a");
    expect(within(root).getByText("已接受")).toBeTruthy();
    await userEvent.keyboard("s");
    expect(root.getAttribute("data-view")).toBe("split");

    rerender(<HunkDiffReview status="error" error="拉取补丁失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("拉取补丁失败");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
