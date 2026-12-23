"use client";

import { AgentUsageScreen, type AgentUsageScreenData } from "@matt-ui/screens";
import { RAW_BILLING_LEDGER_PAYLOAD, type RawBillingLedgerPayload } from "./data";

const adaptBillingLedger = (raw: RawBillingLedgerPayload): AgentUsageScreenData => ({
  title: raw.title,
  subtitle: "通过 adapter 将账单总账载荷转换为月度预测、趋势曲线与成本分摊表",
  billingCycleLabel: raw.month,
  budget: {
    monthlyLimit: raw.capUsd,
    currentSpend: raw.spentUsd,
    projectedSpend: raw.forecastUsd,
    elapsedDays: raw.elapsed,
    totalDays: raw.monthDays,
  },
  dailySeries: raw.timeline.map((item) => ({
    id: item.key,
    dateLabel: item.label,
    dailySpend: item.dayCost,
    cumulativeSpend: item.accCost,
    isProjected: item.future,
  })),
  byProject: raw.projects.map((item, idx) => ({
    id: item.key,
    name: item.title,
    meta: item.owner,
    tone: idx === 0 ? "primary" : "success",
    runs: item.count,
    spend: item.usd,
    sharePercent: item.pct,
  })),
  byModel: raw.models.map((item, idx) => ({
    id: item.key,
    name: item.codename,
    meta: item.tier,
    tone: idx === 0 ? "primary" : "success",
    runs: item.count,
    spend: item.usd,
    sharePercent: item.pct,
  })),
});

export default function AgentUsageScreenAdapterDemo() {
  return (
    <AgentUsageScreen
      data={RAW_BILLING_LEDGER_PAYLOAD}
      adapter={adaptBillingLedger}
      labels={{ breakdownHeading: "沙箱成本分摊明细" }}
    />
  );
}
