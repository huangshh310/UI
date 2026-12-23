"use client";

import { AgentAnalyticsScreen, type AgentAnalyticsScreenData } from "@matt-ui/screens";
import { RAW_MODEL_TELEMETRY_PAYLOAD, type RawModelTelemetryPayload } from "./data";

const adaptModelTelemetry = (raw: RawModelTelemetryPayload): AgentAnalyticsScreenData => ({
  title: raw.workspace,
  subtitle: "通过 adapter 将计量网关原始遥测载荷转换为多模型趋势与用量明细",
  summary: {
    totalRuns: raw.totals.runs,
    successRate: raw.totals.passRate,
    totalTokens: raw.totals.tokens,
    estimatedCostUsd: raw.totals.usd,
  },
  trend: raw.buckets.map((bucket) => ({
    id: bucket.key,
    label: bucket.day,
    tokensByModel: bucket.usage,
  })),
  models: raw.entries.map((entry, idx) => ({
    id: entry.code,
    name: entry.label,
    tone: idx === 0 ? "primary" : "success",
    calls: entry.hits,
    sharePercent: entry.ratio,
    tokens: entry.tok,
    costUsd: entry.cost,
    lastRunAt: entry.updated,
  })),
});

export default function AgentAnalyticsScreenAdapterDemo() {
  return (
    <AgentAnalyticsScreen
      data={RAW_MODEL_TELEMETRY_PAYLOAD}
      adapter={adaptModelTelemetry}
      labels={{ tableHeading: "网关计量明细" }}
    />
  );
}
