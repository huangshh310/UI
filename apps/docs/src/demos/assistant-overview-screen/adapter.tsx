"use client";

import { AssistantOverviewScreen, type AssistantOverviewScreenData } from "@matt-ui/screens";
import { RAW_WORKSPACE_TELEMETRY, type RawWorkspaceTelemetry } from "./data";

const adaptTelemetry = (raw: RawWorkspaceTelemetry): AssistantOverviewScreenData => ({
  title: raw.heading,
  periodLabel: raw.window,
  dailyActivity: raw.days.map((day) => ({
    date: day.iso,
    label: day.short,
    count: day.runs,
    tokens: day.tokenUsed,
  })),
  quota: {
    used: raw.budget.consumed,
    limit: raw.budget.total,
    unit: "Tokens",
    resetText: raw.budget.renewNote,
  },
  recentChats: raw.threads.map((item) => ({
    id: item.id,
    title: item.subject,
    project: item.topic,
    messageCount: item.turns,
    updatedAt: item.ago,
  })),
  generatedFiles: raw.outputs.map((item) => ({
    id: item.id,
    name: item.filename,
    kind: item.ext,
    size: item.bytes,
    createdAt: item.time,
  })),
  monthlyComparisons: raw.kpis.map((kpi) => ({
    id: kpi.key,
    label: kpi.name,
    current: kpi.thisMonth,
    previous: kpi.lastMonth,
    unit: kpi.suffix,
  })),
});

export default function AssistantOverviewScreenAdapterDemo() {
  return (
    <AssistantOverviewScreen
      data={RAW_WORKSPACE_TELEMETRY}
      adapter={adaptTelemetry}
      labels={{
        activityTitle: "每日任务吞吐",
        quotaTitle: "组织算力配额",
        comparisonTitle: "环比运行成效",
      }}
    />
  );
}
