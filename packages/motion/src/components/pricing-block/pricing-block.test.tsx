/**
 * PricingBlock 的行为规约。测试接缝：@matt-ui/motion 公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PricingBlock, type BillingCycle, type PricingBlockItem } from "../../index.js";

afterEach(cleanup);

const TIERS: PricingBlockItem[] = [
  {
    id: "free",
    name: "入门",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["基础功能"],
    ctaLabel: "开始使用",
  },
  {
    id: "pro",
    name: "专业",
    description: "适合小团队",
    monthlyPrice: 120,
    yearlyPrice: 96,
    recommended: true,
    features: ["高级功能", "优先支持"],
    ctaLabel: "选择专业",
  },
];

interface PlanResponse {
  plans: { code: string; title: string; cents: { month: number; year: number } }[];
}

type SelectPlan = (id: string, cycle: BillingCycle, tier: PricingBlockItem) => void;

describe("PricingBlock", () => {
  it("渲染使用者提供的套餐，切换按年计费后回调周期与完整套餐", async () => {
    const user = userEvent.setup();
    const onSelectPlan = vi.fn<SelectPlan>();
    const onCycleChange = vi.fn<(cycle: BillingCycle) => void>();
    render(<PricingBlock data={TIERS} onSelectPlan={onSelectPlan} onCycleChange={onCycleChange} />);

    expect(screen.getByText("¥120/月")).toBeTruthy();
    expect(screen.getByText("最受欢迎")).toBeTruthy();
    expect(screen.getByText("永久免费使用")).toBeTruthy();

    await user.click(screen.getByRole("switch", { name: "按年计费" }));
    expect(onCycleChange).toHaveBeenCalledWith("yearly");
    expect(screen.getByText("¥96/月")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "选择专业" }));
    expect(onSelectPlan).toHaveBeenCalledWith("pro", "yearly", TIERS[1]);
  });

  it("通过 adapter 转换接口数据，formatValue 与 labels 覆盖默认展示", () => {
    const response: PlanResponse = {
      plans: [{ code: "team", title: "Team", cents: { month: 2900, year: 2400 } }],
    };
    render(
      <PricingBlock
        data={response}
        adapter={(source: PlanResponse) =>
          source.plans.map((plan) => ({
            id: plan.code,
            name: plan.title,
            monthlyPrice: plan.cents.month / 100,
            yearlyPrice: plan.cents.year / 100,
            features: [],
            ctaLabel: "Choose",
          }))
        }
        formatValue={(value) => `$${value}`}
        labels={{
          monthly: "Monthly",
          yearly: "Yearly",
          period: "/mo",
          monthlyNote: "Cancel anytime",
        }}
      />,
    );
    expect(screen.getByText("$29/mo")).toBeTruthy();
    expect(screen.getByText("Cancel anytime")).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Yearly" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Choose" })).toBeNull();
  });

  it("受控 cycle 由外部驱动，切换只回调不自行改变", async () => {
    const user = userEvent.setup();
    const onCycleChange = vi.fn<(cycle: BillingCycle) => void>();
    render(<PricingBlock data={TIERS} cycle="yearly" onCycleChange={onCycleChange} />);

    const toggle = screen.getByRole("switch", { name: "按年计费" });
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    await user.click(toggle);
    expect(onCycleChange).toHaveBeenCalledWith("monthly");
    expect(screen.getByText("¥96/月")).toBeTruthy();
  });

  it("缺少数据时展示空态，加载与错误态保留周期切换并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<PricingBlock labels={{ empty: "暂无套餐" }} />);
    expect(screen.getByText("暂无套餐")).toBeTruthy();

    rerender(<PricingBlock status="loading" />);
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.getByRole("switch", { name: "按年计费" })).toBeTruthy();

    rerender(<PricingBlock status="error" error="价格服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("价格服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
