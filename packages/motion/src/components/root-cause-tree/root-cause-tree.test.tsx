import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RootCauseTree, type CauseNode, type FailureRoot } from "../../index.js";
import { buildTreeSummary, computeWideLayout } from "./root-cause-tree.model.js";

afterEach(cleanup);

const sampleFailure: FailureRoot = {
  id: "root",
  title: "结账单测失败",
  detail: "4 / 12",
  gate: "or",
  files: ["checkout.test.ts"],
  children: [
    {
      id: "coupon",
      title: "优惠券未生效",
      gate: "and",
      files: ["app/checkout/coupon.ts", "app/cart/total.ts"],
      at: 217_000,
      children: [
        {
          id: "amount",
          title: "按固定金额传参",
          status: "confirmed",
          at: 205_000,
          files: ["app/checkout/coupon.ts"],
          verdict: "折扣值 20 以固定金额字段下发，网关按减 20 元而非 20% 扣减。",
          evidence: {
            kind: "diff",
            source: "app/checkout/coupon.ts",
            content:
              "- discounts: [{ coupon: code, amount_off: value }]\n+ discounts: [{ coupon: code, percent_off: value }]",
          },
        },
        {
          id: "cart",
          title: "购物车丢弃折扣",
          status: "confirmed",
          at: 212_000,
          files: ["app/cart/total.ts"],
          verdict: "重算总额时未携带已应用的优惠券对象。",
        },
      ],
    },
    {
      id: "gateway",
      title: "支付网关报错",
      status: "ruled-out",
      at: 177_000,
      files: ["logs/gateway.log"],
      verdict: "本次运行全部 14 次支付接口调用均返回 200。",
      evidence: {
        kind: "tool call",
        source: "gateway.logs.list",
        content: '{ "since": "14:02", "status": "error" }\n→ 0 results',
      },
    },
  ],
};

it("正确推导 OR/AND 门控确认路径并生成宽屏正交布局", () => {
  const summary = buildTreeSummary(sampleFailure, false);
  expect(summary.totalHypotheses).toBe(4);
  expect(summary.ruledOutCount).toBe(1);
  expect(summary.rootCauses.map((r) => r.id)).toEqual(["amount", "cart"]);
  expect(summary.byId.get("coupon")?.status).toBe("confirmed");
  expect(summary.root.lit).toBe(true);

  const layout = computeWideLayout(summary.root, 680);
  expect(layout.nodes).toHaveLength(5);
  expect(layout.gates).toHaveLength(2);
  expect(layout.edges.filter((e) => e.lit)).toHaveLength(3);
  expect(layout.edges.filter((e) => e.ruledOut)).toHaveLength(1);
});

it("支持切换选中证据、隐藏已排除分支并触发修复/重试动作回调", async () => {
  const user = userEvent.setup();
  const onAction = vi.fn<(cause: CauseNode, action: "fix" | "retry") => void>();
  render(<RootCauseTree failure={sampleFailure} onAction={onAction} />);

  expect(screen.getByText("4 项假设 · 已排除 1 项")).toBeTruthy();
  expect(screen.getByText(/折扣值 20 以固定金额字段下发/)).toBeTruthy();

  await user.click(screen.getByRole("treeitem", { name: /支付网关报错/ }));
  expect(screen.getByText("本次运行全部 14 次支付接口调用均返回 200。")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "立即修复" })).toBeNull();

  await user.click(screen.getByRole("treeitem", { name: /按固定金额传参/ }));
  await user.click(screen.getByRole("button", { name: "立即修复" }));
  expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ id: "amount" }), "fix");

  await user.click(screen.getByRole("button", { name: /隐藏已排除/ }));
  expect(screen.queryByRole("treeitem", { name: /支付网关报错/ })).toBeNull();
});
