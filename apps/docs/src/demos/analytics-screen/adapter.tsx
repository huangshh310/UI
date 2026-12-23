"use client";

import { AnalyticsScreen, type AnalyticsScreenData } from "@matt-ui/screens";
import { RAW_REVENUE_ANALYTICS_PAYLOAD, type RawRevenueAnalyticsPayload } from "./data";

const adaptRevenueAnalytics = (raw: RawRevenueAnalyticsPayload): AnalyticsScreenData => ({
  title: raw.reportName,
  kpis: raw.summary.map((item) => ({
    id: item.key,
    label: item.name,
    value: item.amount,
    deltaPercent: item.change,
    kind: item.format,
  })),
  channels: raw.sources.map((item) => ({
    id: item.id,
    name: item.label,
    revenue: item.total,
    sharePercent: item.share,
    deltaPercent: item.mom,
  })),
  breakdown: raw.sources.map((item, idx) => ({
    id: `bd-${item.id}`,
    label: item.label,
    value: item.total,
    sharePercent: item.share,
    deltaPercent: item.mom,
    tone: idx === 0 ? "primary" : "success",
  })),
  products: [],
  weeklyTrend: raw.weeks.map((item) => ({
    id: item.id,
    week: item.label,
    revenue: item.current,
    previousRevenue: item.prior,
  })),
});

export default function AnalyticsScreenAdapterDemo() {
  return (
    <AnalyticsScreen
      data={RAW_REVENUE_ANALYTICS_PAYLOAD}
      adapter={adaptRevenueAnalytics}
      labels={{ exportReportAction: "导出周报" }}
    />
  );
}
