"use client";

import {
  AiChatAgentsScreen,
  type AgentBlockerPrompt,
  type AiChatAgentsScreenData,
} from "@matt-ui/screens";
import { RAW_AGENT_RUN_BATCH, type RawAgentRunBatch } from "./data";

const adaptAgentBatch = (raw: RawAgentRunBatch): AiChatAgentsScreenData => {
  const blockers: AgentBlockerPrompt[] = [];
  const agents = raw.workers.map((worker) => {
    const nodes = worker.steps.map((step) => {
      const blockerId = step.state === "blocked" ? `blk-${step.id}` : undefined;
      if (blockerId && step.ask) {
        blockers.push({
          id: blockerId,
          agentId: worker.id,
          agentName: worker.title,
          nodeId: step.id,
          nodeLabel: step.title,
          question: step.ask,
          options: ["允许继续发布", "阻断并生成工单"],
        });
      }
      return { id: step.id, label: step.title, status: step.state, blockerId };
    });
    const status = nodes.some((n) => n.status === "blocked")
      ? ("blocked" as const)
      : nodes.some((n) => n.status === "running")
        ? ("running" as const)
        : ("done" as const);
    return { id: worker.id, name: worker.title, role: worker.specialty, status, nodes };
  });

  return {
    title: raw.batchName,
    runId: raw.batchCode,
    messages: [
      { id: "m-adapt", role: "coordinator", content: "已通过 adapter 接入夜间巡检队列。" },
    ],
    blockers,
    agents,
  };
};

export default function AiChatAgentsScreenAdapterDemo() {
  return (
    <AiChatAgentsScreen
      data={RAW_AGENT_RUN_BATCH}
      adapter={adaptAgentBatch}
      labels={{ resolveAction: "确认并放行" }}
    />
  );
}
