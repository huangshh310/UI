import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type PricingBillingCycle, type PricingPlanItem, PricingPlans } from "../../index.js";

const SAMPLE_PLANS: readonly PricingPlanItem[] = [
  {
    id: "starter",
    name: "起步版",
    monthlyPrice: 29,
    yearlyPrice: 24,
    limits: [
      { label: "月访问量", value: "10k" },
      { label: "成员席位", value: "2" },
    ],
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义域名", included: false },
    ],
  },
  {
    id: "growth",
    name: "成长版",
    badge: "推荐",
    monthlyPrice: 99,
    yearlyPrice: 79,
    limits: [
      { label: "月访问量", value: "100k" },
      { label: "成员席位", value: "10" },
    ],
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义域名", included: true },
    ],
  },
  {
    id: "scale",
    name: "企业版",
    monthlyPrice: "custom",
    yearlyPrice: "custom",
    ctaLabel: "联系顾问",
    limits: [
      { label: "月访问量", value: "不限" },
      { label: "成员席位", value: "不限" },
    ],
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义域名", included: true },
    ],
  },
];

describe("PricingPlans", () => {
  afterEach(() => {
    cleanup();
  });

  it("渲染三档套餐、年付最大折扣徽章、自定义报价与默认展开详情", () => {
    render(
      <PricingPlans
        title="选择适合的方案"
        subtitle="支持 14 天免费试用"
        plans={SAMPLE_PLANS}
        currency="$"
      />,
    );

    expect(screen.getByText("选择适合的方案")).toBeTruthy();
    expect(screen.getByText("−20%")).toBeTruthy();
    expect(screen.getByText("推荐")).toBeTruthy();
    expect(screen.getByText("定制报价")).toBeTruthy();
    expect(screen.getAllByText("按年计费")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "收起详情" })).toHaveLength(3);
  });

  it("支持月付/年付切换、单卡独立折叠详情与套餐选择回调", () => {
    const onSelectPlan = vi.fn<(plan: PricingPlanItem, billing: PricingBillingCycle) => void>();
    render(<PricingPlans plans={SAMPLE_PLANS} onSelectPlan={onSelectPlan} />);

    fireEvent.click(screen.getByRole("radio", { name: /月付/ }));
    expect(screen.getAllByText("按月计费")).toHaveLength(2);

    const toggles = screen.getAllByRole("button", { name: "收起详情" });
    const firstToggle = toggles[0];
    if (!firstToggle) throw new Error("missing details toggle");
    fireEvent.click(firstToggle);
    expect(firstToggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getAllByRole("button", { name: "展开详情" })).toHaveLength(1);

    const trialButtons = screen.getAllByRole("button", { name: "开始免费试用" });
    const growthBtn = trialButtons[1];
    if (!growthBtn) throw new Error("missing growth button");
    fireEvent.click(growthBtn);
    expect(onSelectPlan).toHaveBeenCalledTimes(1);
    expect(onSelectPlan.mock.calls[0]?.[0].id).toBe("growth");
    expect(onSelectPlan.mock.calls[0]?.[1]).toBe("monthly");
  });

  it("支持通过 adapter 接入外部方案数据以及空态与错误重试视图", () => {
    interface TierApi {
      heading: string;
      tiers: { code: string; title: string; m: number; y: number }[];
    }

    const payload: TierApi = {
      heading: "云服务套餐",
      tiers: [{ code: "pro", title: "专业版", m: 199, y: 159 }],
    };

    render(
      <PricingPlans
        data={payload}
        adapter={(source) => ({
          title: source.heading,
          currency: "CNY",
          plans: source.tiers.map((tier) => ({
            id: tier.code,
            name: tier.title,
            monthlyPrice: tier.m,
            yearlyPrice: tier.y,
            limits: [{ label: "并发任务", value: "20" }],
            features: [{ label: "SLA 保障", included: true }],
          })),
        })}
      />,
    );

    expect(screen.getByText("云服务套餐")).toBeTruthy();
    expect(screen.getByText("专业版")).toBeTruthy();

    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<PricingPlans plans={[]} status="empty" />);
    expect(screen.getByText("暂无定价方案")).toBeTruthy();

    rerender(<PricingPlans plans={[]} status="error" error="定价服务不可用" onRetry={onRetry} />);
    expect(screen.getByText("定价服务不可用")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
