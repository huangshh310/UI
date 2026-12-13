import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentLedger, type LedgerEntry } from "../../index.js";

const base = 1_800_000_000_000;
const minute = 60_000;

function fixture(): LedgerEntry[] {
  return [
    {
      id: "email",
      action: "发送通知邮件",
      target: "3,812 位客户",
      system: "HubSpot",
      at: base - 20 * 1000,
      detail: "新价格与优惠码 LAUNCH20",
      dependsOn: ["price"],
      reversible: false,
    },
    {
      id: "post",
      action: "发布到 #launch",
      target: "新价格已上线",
      system: "Slack",
      at: base - 30 * 1000,
      detail: "附定价页链接",
      dependsOn: ["price"],
      reversible: false,
    },
    {
      id: "deals",
      action: "更新 212 笔交易",
      target: "第四季度续约",
      system: "HubSpot",
      at: base - minute,
      change: ["每个席位 $29", "每个席位 $34"],
      dependsOn: ["price"],
    },
    {
      id: "coupon",
      action: "创建优惠码",
      target: "LAUNCH20",
      system: "Stripe",
      at: base - minute,
      detail: "首年 8 折 · 7 天后截止",
      dependsOn: ["price"],
    },
    {
      id: "price",
      action: "修改价格",
      target: "专业版",
      system: "Stripe",
      at: base - 2 * minute,
      change: ["$29 / 月", "$34 / 月"],
    },
    {
      id: "merge",
      action: "合并 PR #482",
      target: "定价页 v2",
      system: "GitHub",
      at: base - 2 * minute,
      change: ["pricing-v2", "main"],
    },
  ];
}

afterEach(cleanup);

describe("AgentLedger", () => {
  it("按时间倒序渲染条目并展示变更与相对时间", () => {
    render(<AgentLedger entries={fixture()} agent="发布助手" now={base} />);
    const list = screen.getByRole("list", { name: "变更账簿" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows[0]!.textContent).toContain("发送通知邮件");
    expect(rows.at(-1)?.textContent).toContain("合并 PR #482");
    expect(screen.getByText("$29 / 月").className).toContain("line-through");
    expect(screen.getByText(/20 秒前/)).toBeTruthy();
    expect(screen.getByText("6 项变更")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /发送通知邮件/ })).toBeNull();
  });

  it("撤销会级联可逆依赖并报告全部标识,重做恢复已撤销项", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn<(ids: string[]) => void>();
    const onRedo = vi.fn<(ids: string[]) => void>();
    render(<AgentLedger entries={fixture()} now={base} onUndo={onUndo} onRedo={onRedo} />);
    const undo = screen.getByRole("button", { name: /撤销：修改价格/ });
    expect(undo.getAttribute("aria-label")).toContain("还影响 2 项");
    await user.click(undo);
    expect(onUndo).toHaveBeenCalledWith(expect.arrayContaining(["price", "deals", "coupon"]));
    expect(onUndo.mock.calls[0]?.[0]).toHaveLength(3);
    expect(screen.getByRole("button", { name: /重做：修改价格/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /重做：更新 212 笔交易/ })).toBeTruthy();
    expect(screen.getAllByText("不可撤销")).toHaveLength(2);
    expect(screen.getByText("· 3 项已撤销")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /重做：修改价格/ }));
    expect(onRedo).toHaveBeenCalledWith(expect.arrayContaining(["price", "deals", "coupon"]));
    expect(document.querySelectorAll("[data-undone]")).toHaveLength(0);
  });

  it("受控模式只回调不自行切换,pointAt 高亮级联范围", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn<(ids: string[]) => void>();
    const { unmount: unmountControlled } = render(
      <AgentLedger entries={fixture()} now={base} undone={[]} onUndo={onUndo} />,
    );
    await user.click(screen.getByRole("button", { name: /撤销：修改价格/ }));
    expect(onUndo).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /重做/ })).toBeNull();
    unmountControlled();

    const { unmount } = render(<AgentLedger entries={fixture()} now={base} pointAt="price" />);
    const priceRow = screen
      .getAllByRole("listitem")
      .find((row) => row.textContent?.includes("修改价格"))!;
    expect(priceRow.getAttribute("data-pointed")).toBe("");
    expect(screen.getAllByText("也会撤销")).toHaveLength(2);
    expect(screen.getAllByText("不可撤销")).toHaveLength(2);
    unmount();
  });
});
