import { act, cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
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

it("按风险排序队列，支持筛选、检视存疑批注、批准与撤销", async () => {
  const user = userEvent.setup();
  const onDecide = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
  const onUndo = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
  render(
    <ReviewCenter
      items={sampleItems}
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
      items={[sampleItems[2]!, sampleItems[0]!]}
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

it("支持命令式句柄选择、跳过与批准", async () => {
  const ref = createRef<ReviewCenterHandle>();
  const onSkip = vi.fn<(item: ReviewItem) => void>();
  const onDecide = vi.fn<(item: ReviewItem, result: ReviewDecisionResult) => void>();
  render(
    <ReviewCenter
      ref={ref}
      items={sampleItems}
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
