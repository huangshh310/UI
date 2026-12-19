"use client";

import { RootCauseTree, type CauseNode, type CauseStatus, type FailureRoot } from "@matt-ui/motion";
import {
  CreditCard,
  Database,
  GitCommitHorizontal,
  RotateCcw,
  ShoppingCart,
  Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";

interface StepStatus {
  coupon: CauseStatus;
  amount: CauseStatus;
  cart: CauseStatus;
  gateway: CauseStatus;
  fixtures: CauseStatus;
}

const STEPS: readonly StepStatus[] = [
  { coupon: "checking", amount: "open", cart: "open", gateway: "checking", fixtures: "open" },
  {
    coupon: "checking",
    amount: "checking",
    cart: "open",
    gateway: "ruled-out",
    fixtures: "checking",
  },
  {
    coupon: "checking",
    amount: "confirmed",
    cart: "checking",
    gateway: "ruled-out",
    fixtures: "ruled-out",
  },
  {
    coupon: "confirmed",
    amount: "confirmed",
    cart: "confirmed",
    gateway: "ruled-out",
    fixtures: "ruled-out",
  },
];

const AMOUNT_NODE: CauseNode = {
  id: "amount",
  title: "按固定金额传参",
  icon: <CreditCard size={13} className="text-info" />,
  files: ["app/checkout/coupon.ts"],
  verdict: "折扣值 20 以 amount_off 字段传出，支付网关将其解析为直减 20 元，而非 20% 折扣。",
  evidence: {
    kind: "diff",
    source: "app/checkout/coupon.ts",
    content:
      "- discounts: [{ coupon: code, amount_off: value }]\n+ discounts: [{ coupon: code, percent_off: value }]",
  },
};

const CART_NODE: CauseNode = {
  id: "cart",
  title: "购物车丢弃折扣",
  icon: <ShoppingCart size={13} className="text-card-foreground" />,
  files: ["app/cart/total.ts", "app/cart/reducer.ts"],
  verdict: "切换配送方式触发总额重算时，reducer 直接以商品原价覆盖了已计算的折扣字段。",
  evidence: {
    kind: "diff",
    source: "app/cart/total.ts",
    content:
      "- return { ...state, total: sumItems(state.items) };\n+ return { ...state, total: applyDiscount(sumItems(state.items), state.coupon) };",
  },
};

const GATEWAY_NODE: CauseNode = {
  id: "gateway",
  title: "支付网关报错",
  icon: <GitCommitHorizontal size={13} />,
  files: ["logs/gateway.log"],
  verdict: "本次测试周期内全部 14 次网关接口调用均返回 HTTP 200，无错误码或限流记录。",
  evidence: {
    kind: "tool call",
    source: "gateway.logs.list",
    content: '{ "since": "14:02", "status": "error" }\n→ 0 results',
  },
};

const FIXTURES_NODE: CauseNode = {
  id: "fixtures",
  title: "测试夹具过期",
  icon: <Database size={13} />,
  files: ["fixtures/prices.json"],
  verdict: "核对 fixtures/prices.json 与最新商品表快照，全部 12 组价格 ID 均一致。",
  evidence: {
    kind: "query",
    source: "fixtures/prices.json",
    content: "SELECT count(*) FROM prices WHERE id IN (...fixtures)\n→ 12 / 12 matched",
  },
};

export function buildDemoFailure(step: StepStatus, detail: string): FailureRoot {
  return {
    id: "checkout-fail",
    title: "结账单测失败",
    detail,
    gate: "or",
    icon: <Terminal size={13} />,
    files: ["tests/checkout.test.ts"],
    verdict:
      step.coupon === "confirmed"
        ? "已确认优惠券未生效由两处缺陷共同导致，需同时修复传参字段与购物车重算逻辑。"
        : "正在并行排查优惠券逻辑、支付网关日志与测试价格夹具。",
    children: [
      {
        id: "coupon",
        title: "优惠券未生效",
        gate: "and",
        status: step.coupon,
        at: step.coupon === "confirmed" ? 217_000 : undefined,
        icon: <CreditCard size={13} className="text-info" />,
        files: ["app/checkout/coupon.ts", "app/cart/total.ts"],
        verdict: "仅在传参字段错误且购物车丢失折扣两个条件同时成立时，结账金额回归原价。",
        children: [
          {
            ...AMOUNT_NODE,
            status: step.amount,
            at: step.amount === "confirmed" ? 205_000 : undefined,
          },
          { ...CART_NODE, status: step.cart, at: step.cart === "confirmed" ? 212_000 : undefined },
        ],
      },
      {
        ...GATEWAY_NODE,
        status: step.gateway,
        at: step.gateway === "ruled-out" ? 177_000 : undefined,
      },
      {
        ...FIXTURES_NODE,
        status: step.fixtures,
        at: step.fixtures === "ruled-out" ? 189_000 : undefined,
      },
    ],
  };
}

export const RESOLVED_RCT_STEP: StepStatus = STEPS[STEPS.length - 1]!;

export function RootCauseTreeBasic() {
  const [stepIdx, setStepIdx] = useState(STEPS.length - 1);
  const [detail, setDetail] = useState("4 / 12");

  useEffect(() => {
    if (stepIdx >= STEPS.length - 1) return;
    const timer = window.setTimeout(
      () => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1)),
      1350,
    );
    return () => window.clearTimeout(timer);
  }, [stepIdx]);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2.5">
      <RootCauseTree
        title="根因定位"
        failure={buildDemoFailure(STEPS[stepIdx]!, detail)}
        onAction={(cause, action) =>
          setDetail(
            action === "fix"
              ? `已推送「${cause.title}」修复 · 重跑中`
              : `已从「${cause.title}」重新验证`,
          )
        }
      />
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            setDetail("4 / 12");
            setStepIdx(0);
          }}
          className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-muted/70 px-2.5 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCcw size={12} aria-hidden="true" />
          重放排查过程
        </button>
      </div>
    </div>
  );
}
