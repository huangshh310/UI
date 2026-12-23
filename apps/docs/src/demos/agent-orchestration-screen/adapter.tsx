"use client";

import { AgentOrchestrationScreen, type AgentOrchestrationData } from "@matt-ui/screens";
import { RAW_ORCHESTRATION_SNAPSHOT, type RawOrchestrationSnapshot } from "./data";

const adaptOrchestrationSnapshot = (raw: RawOrchestrationSnapshot): AgentOrchestrationData => ({
  runId: raw.jobCode,
  title: raw.pipelineName,
  subtitle: "通过 adapter 将后端编排快照映射为多智能体树状画布",
  runState: raw.active ? "running" : "paused",
  agents: raw.nodes.map((node) => ({
    id: node.code,
    parentId: node.leader,
    name: node.label,
    role: node.duty,
    model: node.engine,
    status: node.state,
    subtasks: [{ id: `${node.code}-t1`, title: `${node.duty}核验`, status: node.state }],
    contextUsedTokens: node.tokens,
    contextLimitTokens: node.budget,
    inputTokens: Math.round(node.tokens * 0.72),
    outputTokens: Math.round(node.tokens * 0.28),
    costUsd: node.usd,
  })),
  traces: raw.events.map((event) => ({
    id: event.seq,
    agentId: event.nodeCode,
    agentName: event.nodeLabel,
    action: event.op,
    timestamp: event.at,
    durationMs: event.ms,
    status: event.state,
  })),
});

export default function AgentOrchestrationScreenAdapterDemo() {
  return (
    <AgentOrchestrationScreen
      data={RAW_ORCHESTRATION_SNAPSHOT}
      adapter={adaptOrchestrationSnapshot}
      labels={{ pauseRun: "挂起当前作业" }}
    />
  );
}
