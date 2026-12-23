"use client";

import { AgentExecutionsScreen, type AgentExecutionsScreenData } from "@matt-ui/screens";
import { RAW_PIPELINE_RUN_FEED, type RawPipelineRunFeed } from "./data";

const adaptPipelineRunFeed = (raw: RawPipelineRunFeed): AgentExecutionsScreenData => ({
  title: raw.streamName,
  timeWindowLabel: raw.window,
  runs: raw.records.map((rec) => ({
    id: rec.execId,
    title: rec.name,
    agentName: rec.owner,
    status: rec.status,
    startedAtLabel: rec.clock,
    startOffsetMs: rec.offsetMs,
    durationMs: rec.durationMs,
    contextSummary: rec.note,
    stages: [
      {
        id: `${rec.execId}-main`,
        label: rec.name,
        kind: rec.status === "awaiting_approval" ? "approval" : "tool",
        offsetMs: 0,
        durationMs: rec.durationMs,
        status: rec.status,
      },
    ],
  })),
});

export default function AgentExecutionsScreenAdapterDemo() {
  return (
    <AgentExecutionsScreen
      data={RAW_PIPELINE_RUN_FEED}
      adapter={adaptPipelineRunFeed}
      labels={{ followRunAction: "订阅告警追踪" }}
    />
  );
}
