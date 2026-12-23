"use client";

import { AiChatSpendScreen, type AiChatSpendScreenData } from "@matt-ui/screens";
import { RAW_BILLING_SNAPSHOT, type RawBillingSnapshot } from "./data";

const adaptBillingSnapshot = (raw: RawBillingSnapshot): AiChatSpendScreenData => ({
  title: raw.tenant,
  billingPeriod: "Adapter 实时接入",
  monthlyBudget: raw.monthLimit,
  baselineMonthlySpend: raw.currentRunRate,
  allocations: raw.vendorItems.map((item) => ({
    id: item.code,
    name: item.vendor,
    provider: item.vendor,
    dimension: "provider",
    spend: item.cost,
    share: item.ratio,
  })),
  weeklyTrend: raw.weeks.map((week) => ({
    id: week.label,
    week: week.label,
    actual: week.cost,
  })),
  messages: [
    {
      id: "adapt-spend-1",
      role: "assistant",
      content: "已通过 adapter 将底层算力账单映射为成本优化沙盘，可直接在右侧调节三项杠杆。",
    },
  ],
});

export default function AiChatSpendScreenAdapterDemo() {
  return (
    <AiChatSpendScreen
      data={RAW_BILLING_SNAPSHOT}
      adapter={adaptBillingSnapshot}
      labels={{ applyPlanAction: "下发成本策略" }}
    />
  );
}
