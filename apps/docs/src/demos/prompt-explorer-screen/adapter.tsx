"use client";

import { PromptExplorerScreen, type PromptExplorerScreenData } from "@matt-ui/screens";
import { RAW_PROMPT_INSIGHTS_PAYLOAD, type RawPromptInsightsPayload } from "./data";

const adaptPromptInsights = (raw: RawPromptInsightsPayload): PromptExplorerScreenData => ({
  title: raw.title,
  initialQuery: raw.keyword,
  regions: raw.regions.map((item) => ({ id: item.code, label: item.name })),
  models: raw.engines.map((item) => ({ id: item.code, label: item.name })),
  relatedPrompts: raw.related.map((item) => ({
    id: item.id,
    prompt: item.query,
    monthlyVolume: item.volume,
    growthPercent: item.mom,
    intent: item.tag,
  })),
  risingPrompts: raw.trending.map((item) => ({
    id: item.id,
    prompt: item.query,
    monthlyVolume: item.volume,
    growthPercent: item.mom,
  })),
});

export default function PromptExplorerScreenAdapterDemo() {
  return (
    <PromptExplorerScreen
      data={RAW_PROMPT_INSIGHTS_PAYLOAD}
      adapter={adaptPromptInsights}
      labels={{ analyzeAction: "分析运维提示词" }}
    />
  );
}
