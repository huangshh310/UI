import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AwaySummary, type AwayItem } from "../../index.js";

afterEach(cleanup);

const baseNow = new Date("2026-12-13T11:54:00Z");
const baseSince = new Date("2026-12-13T09:40:00Z");

const sampleItems: AwayItem[] = [
  { id: "auth", title: "鉴权模块重构", kind: "done", detail: "已提交 PR #482" },
  { id: "billing", title: "账单同步", kind: "failed", detail: "Stripe 触发限流" },
  {
    id: "ingest",
    title: "数据接入管道",
    kind: "needs-you",
    detail: "等待确认：使用 Kafka 还是 SQS？",
  },
  { id: "weekly", title: "周报发送", kind: "needs-you", detail: "发给负责人还是全员？" },
  { id: "usage", title: "用量页面", kind: "done", detail: "已发布至预发环境" },
  { id: "eval", title: "评测文档", kind: "done", detail: "已更新 14 篇文档" },
  { id: "load", title: "压测任务", kind: "done", detail: "通过每分钟 2 万事件" },
];

describe("AwaySummary", () => {
  it("按待决定、失败、已完成排序展示，并支持展开更多时聚焦首条新行", async () => {
    const user = userEvent.setup();
    render(<AwaySummary since={baseSince} now={baseNow} items={sampleItems} limit={5} />);

    const card = screen.getByRole("article", { name: /离开期间/ });
    expect(card.textContent).toContain("2 小时 14 分");
    expect(card.textContent).toContain("2 项待决定");
    expect(card.textContent).toContain("1 项失败");
    expect(card.textContent).toContain("4 项已完成");

    const buttons = within(card)
      .getAllByRole("button")
      .filter((el) => el.getAttribute("data-slot") === "away-action");
    expect(buttons.slice(0, 3).map((b) => b.getAttribute("aria-label"))).toEqual([
      "去决定：数据接入管道",
      "去决定：周报发送",
      "重试：账单同步",
    ]);

    const moreBtn = screen.getByRole("button", { name: "展开其余 2 项" });
    expect(moreBtn.getAttribute("aria-expanded")).toBe("false");
    await user.click(moreBtn);
    expect(screen.getByRole("button", { name: "收起" }).getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("查看：评测文档");
  });

  it("支持异步操作加载态（保持可聚焦）、状态变更播报及行序稳定", async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    const onAction = vi.fn<(id: string, item: AwayItem) => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );

    const { rerender } = render(
      <AwaySummary
        since={baseSince}
        now={baseNow}
        items={sampleItems.slice(0, 4)}
        onAction={onAction}
      />,
    );

    const decideBtn = screen.getByRole("button", { name: "去决定：数据接入管道" });
    await user.click(decideBtn);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(decideBtn.getAttribute("aria-busy")).toBe("true");
    expect(decideBtn.getAttribute("aria-disabled")).toBe("true");
    expect(decideBtn.hasAttribute("disabled")).toBe(false);

    // 加载中再次点击不重复触发
    await user.click(decideBtn);
    expect(onAction).toHaveBeenCalledTimes(1);

    finish();
    const updated: AwayItem[] = sampleItems
      .slice(0, 4)
      .map((item) =>
        item.id === "ingest" ? { ...item, kind: "done", detail: "已选 Kafka" } : item,
      );
    rerender(<AwaySummary since={baseSince} now={baseNow} items={updated} onAction={onAction} />);

    const live = screen.getByRole("status");
    expect(live.textContent).toContain("数据接入管道");
    expect(live.textContent).toContain("已完成");

    // 已解决项保持在原槽位，不跳动
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]?.textContent).toContain("数据接入管道");
  });

  it("支持知道了与 Esc 折叠为分隔线，重新展开时恢复焦点", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn<() => void>();
    const onCollapsedChange = vi.fn<(collapsed: boolean) => void>();

    render(
      <AwaySummary
        since={baseSince}
        now={baseNow}
        items={sampleItems.slice(0, 3)}
        timeStyle="clock"
        onDismiss={onDismiss}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    const retryBtn = screen.getByRole("button", { name: "重试：账单同步" });
    retryBtn.focus();
    await user.keyboard("{Escape}");

    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    const dividerBtn = screen.getByRole("button", { name: /条动态/ });
    expect(dividerBtn.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(dividerBtn);

    await user.click(dividerBtn);
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(retryBtn);

    await user.click(screen.getByRole("button", { name: "知道了" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    expect(document.activeElement).toBe(dividerBtn);
  });

  it("支持隐藏单行操作按钮与自定义文案", () => {
    render(
      <AwaySummary
        since={baseSince}
        now={baseNow}
        items={[
          { id: "a", title: "只读归档", kind: "done", action: false },
          { id: "b", title: "发布审批", kind: "needs-you", action: "立即审批" },
        ]}
        labels={{ title: "离线动态", dismiss: "已阅" }}
      />,
    );

    expect(screen.getByText("离线动态")).toBeTruthy();
    expect(screen.getByRole("button", { name: "已阅" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /只读归档/ })).toBeNull();
    expect(screen.getByRole("button", { name: "立即审批：发布审批" })).toBeTruthy();
  });
});
