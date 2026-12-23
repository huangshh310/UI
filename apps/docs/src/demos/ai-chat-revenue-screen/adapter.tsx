"use client";

import { AiChatRevenueScreen, type AiChatRevenueScreenData } from "@matt-ui/screens";
import { RAW_REVENUE_REPORT, type RawRevenueReportPayload } from "./data";

const adaptRevenueReport = (raw: RawRevenueReportPayload): AiChatRevenueScreenData => ({
  title: raw.reportTitle,
  datasetLabel: "Adapter 实时适配",
  ranges: [
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
  ],
  messages: [
    {
      id: "adapt-1",
      role: "assistant",
      content: raw.summaryText,
      kpis: [
        {
          id: "adapt-total",
          label: "本月累计确认营收",
          value: raw.quarterTotal,
          delta: raw.yoyGrowthLabel,
          trend: "up",
        },
      ],
      showAnalytics: true,
    },
  ],
  yoySeries: raw.weeklyRows.map((row) => ({
    id: row.week,
    period: row.week,
    current: row.thisYear,
    previous: row.lastYear,
  })),
  regions: raw.regionRows.map((row) => ({
    id: row.code,
    name: row.title,
    revenue: row.amount,
    share: row.pct,
    growth: row.yoy,
    trend: "up",
  })),
  forecastSeries: raw.weeklyRows.map((row) => ({
    id: `fc-${row.week}`,
    period: row.week,
    actual: row.thisYear,
    projected: Math.round(row.thisYear * 1.08),
    low: Math.round(row.thisYear * 1.02),
    high: Math.round(row.thisYear * 1.15),
  })),
  forecastTarget: 2500000,
});

export default function AiChatRevenueScreenAdapterDemo() {
  return (
    <AiChatRevenueScreen
      data={RAW_REVENUE_REPORT}
      adapter={adaptRevenueReport}
      labels={{ analystRole: "经营分析助手" }}
    />
  );
}
