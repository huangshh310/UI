"use client";

import { AgentRunDetailScreen, type AgentRunDetailData } from "@matt-ui/screens";
import { RAW_TRACE_RECORD_PAYLOAD, type RawTraceRecordPayload } from "./data";

const adaptTraceRecord = (raw: RawTraceRecordPayload): AgentRunDetailData => ({
  runId: raw.id,
  title: raw.taskLabel,
  subtitle: "通过 adapter 将原始追踪链路转换为单次运行步进时间轴",
  agentName: raw.runner,
  summary: {
    totalDurationMs: raw.totalMs,
    totalCostUsd: raw.cost,
    totalTokens: raw.tokens,
    status: raw.nodes.some((node) => node.category === "failure") ? "partial_failed" : "succeeded",
  },
  spans: raw.nodes.map((node, index) => ({
    id: node.uid,
    name: node.label,
    kind: node.category,
    startMs: node.offset,
    durationMs: node.elapsed,
    depth: index === 0 ? 0 : 1,
    inputPayload: node.req,
    outputPayload: node.res,
    errorMessage: node.err,
  })),
});

export default function AgentRunDetailScreenAdapterDemo() {
  return (
    <AgentRunDetailScreen
      data={RAW_TRACE_RECORD_PAYLOAD}
      adapter={adaptTraceRecord}
      labels={{ totalCostLabel: "估算费用" }}
    />
  );
}
