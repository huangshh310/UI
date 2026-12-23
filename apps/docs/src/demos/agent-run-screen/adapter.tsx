"use client";

import { AgentRunScreen, type AgentRunData } from "@matt-ui/screens";
import { RAW_AGENT_JOB_DETAIL, type RawAgentJobDetail } from "./data";

const adaptAgentJob = (raw: RawAgentJobDetail): AgentRunData => ({
  runId: raw.jobId,
  title: raw.headline,
  runStatus: raw.phase,
  metrics: { tokenCount: raw.tokens },
  planSteps: raw.steps.map((step) => ({
    id: step.id,
    title: step.label,
    status: step.ok ? "completed" : "running",
  })),
  draft: {
    title: raw.deliverableTitle,
    formatLabel: "Text",
    content: raw.deliverableBody,
  },
});

export default function AgentRunScreenAdapterDemo() {
  return (
    <AgentRunScreen
      data={RAW_AGENT_JOB_DETAIL}
      adapter={adaptAgentJob}
      labels={{ acceptDraftAction: "确认归档草稿" }}
    />
  );
}
