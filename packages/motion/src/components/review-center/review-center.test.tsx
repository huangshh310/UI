import { act, cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ReviewCenter,
  type ReviewCenterHandle,
  type ReviewDecisionResult,
  type ReviewItem,
} from "../../index.js";

afterEach(cleanup);

const baseNow = 1_760_000_000_000;
const sampleItems: ReviewItem[] = [
  {
    id: "low-msg",
    title: "发送版本更新通知",
    agent: "发布助手",
    type: "消息草稿",
    risk: "low",
    confidence: 0.92,
    createdAt: baseNow - 2 * 60_000,
    body: "本周已完成灰度上线。",
  },
  {
    id: "high-pr",
    title: "合并 Webhook 重试逻辑",
    agent: "Coder",
    model: "Opus 5.5",
    type: "代码变更",
    risk: "high",
    confidence: 0.55,
    createdAt: baseNow - 28 * 60_000,
    reasoning: "增加指数退避策略避免超时。",
    files: [
      {
        path: "src/deliver.ts",
        added: 2,
        removed: 1,
        diff: " const ok = true;\n-if (!endpoint) return;\n+await send(endpoint);",
        notes: [{ text: "if (!endpoint) return;", note: "移除了空值保护。" }],
      },
    ],
  },
  {
    id: "med-refund",
    title: "订单 #4821 全额退款",
    agent: "客服助手",
    type: "退款审批",
    risk: "medium",
    confidence: 0.64,
    createdAt: baseNow - 9 * 60_000,
    fields: [
      { key: "amount", label: "金额", value: [{ text: "¥184.00", note: "超出自动阈值。" }] },
    ],
    body: "已为您办理全额退款。",
  },
];

interface RawApprovalTicket {
  ticket_id: string;
  summary: string;
  bot: string;
  category: string;
  severity: "high" | "medium" | "low";
  score: number;
  created_ms: number;
  draft_body: string;
}

describe("ReviewCenter", () => {
  it("按风险排序队列，支持筛选、检视存疑批注、批准与撤销", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
    const onUndo = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
    render(
      <ReviewCenter
        data={sampleItems}
        reviewed={10}
        now={baseNow}
        onDecide={onDecide}
        onUndo={onUndo}
      />,
    );
    const queue = screen.getByRole("list", { name: "待审队列" });
    const rows = within(queue).getAllByRole("button");
    expect(rows[0]?.textContent).toContain("合并 Webhook 重试逻辑");
    expect(rows[1]?.textContent).toContain("订单 #4821 全额退款");

    await user.click(screen.getByRole("button", { name: "1 处存疑" }));
    expect(screen.getByRole("tooltip", { name: "Agent 批注" }).textContent).toContain(
      "移除了空值保护",
    );

    await user.click(screen.getByRole("button", { name: /批准/ }));
    expect(onDecide).toHaveBeenCalledWith(sampleItems[1], { decision: "approve" });
    expect(screen.getByText("已批准")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /撤销/ }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(
      within(screen.getByRole("list", { name: "待审队列" })).getAllByRole("button"),
    ).toHaveLength(3);
  });

  it("支持编辑修改后批准、拒绝自定义原因、跳过与检索过滤", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
    const onSkip = vi.fn<(item: ReviewItem) => void>();
    render(
      <ReviewCenter
        data={[sampleItems[2]!, sampleItems[0]!]}
        now={baseNow}
        searchable
        onDecide={onDecide}
        onSkip={onSkip}
      />,
    );

    await user.click(screen.getByRole("button", { name: /编辑/ }));
    const amount = screen.getByRole("textbox", { name: "金额" });
    await user.clear(amount);
    await user.type(amount, "¥120.00");
    await user.click(screen.getByRole("button", { name: /修改后批准/ }));
    expect(onDecide).toHaveBeenLastCalledWith(sampleItems[2], {
      decision: "approve",
      text: "已为您办理全额退款。",
      fields: { amount: "¥120.00" },
    });

    await user.click(screen.getByRole("button", { name: /拒绝/ }));
    await user.type(screen.getByRole("textbox", { name: "自定义拒绝原因" }), "需先核对灰度名单");
    await user.click(screen.getByRole("button", { name: "确认拒绝" }));
    expect(onDecide).toHaveBeenLastCalledWith(sampleItems[0], {
      decision: "reject",
      reason: "需先核对灰度名单",
    });
    expect(await screen.findByText("全部审阅完成")).toBeTruthy();
  });

  it("支持加载态、空态、错误态及 onRetry，并保持工作台标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<ReviewCenter title="发布审批台" status="loading" />);
    expect(screen.getByText("发布审批台")).toBeTruthy();
    expect(document.querySelector('[data-slot="review-center"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<ReviewCenter title="发布审批台" data={[]} labels={{ empty: "队列为空" }} />);
    expect(screen.getByText("发布审批台")).toBeTruthy();
    expect(screen.getByText("队列为空")).toBeTruthy();

    rerender(
      <ReviewCenter title="发布审批台" status="error" error="审批接口不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("审批接口不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 转换、formatDate、labels 覆盖、受控 filter/selectedId 与未提供回调时隐藏入口", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(filter: "all" | "high" | "unsure") => void>();
    const onSelectedIdChange = vi.fn<(id: string | null) => void>();
    const tickets: RawApprovalTicket[] = [
      {
        ticket_id: "tk-1",
        summary: "Approve release note",
        bot: "ReleaseBot",
        category: "Release",
        severity: "low",
        score: 0.95,
        created_ms: baseNow - 300_000,
        draft_body: "All checks passed.",
      },
      {
        ticket_id: "tk-2",
        summary: "Rotate staging secret",
        bot: "OpsBot",
        category: "Ops",
        severity: "high",
        score: 0.52,
        created_ms: baseNow - 600_000,
        draft_body: "Rotate secret now.",
      },
    ];

    render(
      <ReviewCenter
        title="Approvals"
        data={tickets}
        adapter={(list: RawApprovalTicket[]) =>
          list.map((t) => ({
            id: t.ticket_id,
            title: t.summary,
            agent: t.bot,
            type: t.category,
            risk: t.severity,
            confidence: t.score,
            createdAt: t.created_ms,
            body: t.draft_body,
          }))
        }
        now={baseNow}
        filter="all"
        onFilterChange={onFilterChange}
        selectedId="tk-1"
        onSelectedIdChange={onSelectedIdChange}
        formatDate={() => "5 min ago"}
        labels={{
          filterAll: "All",
          filterHigh: "High",
          filterUnsure: "Unsure",
        }}
      />,
    );

    expect(screen.getByText("All checks passed.")).toBeTruthy();
    expect(screen.getAllByText("5 min ago").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /批准/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /跳过/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: /High/ }));
    expect(onFilterChange).toHaveBeenCalledWith("high");

    await user.click(screen.getByRole("button", { name: /Rotate staging secret/ }));
    expect(onSelectedIdChange).toHaveBeenCalledWith("tk-2");
  });

  it("支持命令式句柄选择、跳过与批准", () => {
    const ref = createRef<ReviewCenterHandle>();
    const onSkip = vi.fn<(item: ReviewItem) => void>();
    const onDecide = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
    render(
      <ReviewCenter
        ref={ref}
        data={sampleItems}
        now={baseNow}
        onSkip={onSkip}
        onDecide={onDecide}
      />,
    );
    act(() => ref.current?.select("low-msg"));
    act(() => ref.current?.skip());
    expect(onSkip).toHaveBeenCalledWith(sampleItems[0]);
    act(() => ref.current?.approve());
    expect(onDecide).toHaveBeenCalledTimes(1);
  });
});
