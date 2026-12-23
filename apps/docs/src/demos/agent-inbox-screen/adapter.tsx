"use client";

import { AgentInboxScreen, type AgentInboxScreenData } from "@matt-ui/screens";
import { RAW_ORCHESTRATOR_TICKET, type RawOrchestratorTicket } from "./data";

const adaptOrchestratorTicket = (raw: RawOrchestratorTicket): AgentInboxScreenData => ({
  title: raw.boardTitle,
  orchestratorName: "SecOps-Orch",
  items: raw.entries.map((entry) => ({
    id: entry.ticketId,
    kind: "approval",
    title: entry.title,
    prompt: entry.detail,
    agentName: entry.agent,
    urgency: "high",
    action: {
      actionName: entry.command,
      target: entry.resource,
      riskLevel: "high",
    },
  })),
});

export default function AgentInboxScreenAdapterDemo() {
  return (
    <AgentInboxScreen
      data={RAW_ORCHESTRATOR_TICKET}
      adapter={adaptOrchestratorTicket}
      labels={{ submitDecision: "确认裁决并推进" }}
    />
  );
}
