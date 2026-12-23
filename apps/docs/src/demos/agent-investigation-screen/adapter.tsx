"use client";

import { AgentInvestigationScreen, type AgentInvestigationScreenData } from "@matt-ui/screens";
import { RAW_INCIDENT_REPORT_PAYLOAD, type RawIncidentReportPayload } from "./data";

const adaptIncidentReport = (raw: RawIncidentReportPayload): AgentInvestigationScreenData => ({
  incident: {
    id: raw.caseNo,
    title: raw.headline,
    severity: raw.level,
    impactScope: raw.affected,
    status: "awaiting-approval",
  },
  steps: raw.nodes.map((node) => ({
    id: node.id,
    phase: node.stage,
    branchId: node.lane,
    branchLabel: node.laneName,
    title: node.label,
    agentName: node.owner,
    status: node.verdict,
    summary: node.note,
  })),
  findings: raw.conclusions.map((item) => ({
    id: item.id,
    title: item.heading,
    detail: item.text,
    isRootCause: item.root,
  })),
  fixProposal: {
    id: raw.actionPlan.id,
    title: raw.actionPlan.label,
    summary: raw.actionPlan.detail,
    risk: "low",
    status: "pending",
    changes: raw.actionPlan.steps,
  },
});

export default function AgentInvestigationScreenAdapterDemo() {
  return (
    <AgentInvestigationScreen
      data={RAW_INCIDENT_REPORT_PAYLOAD}
      adapter={adaptIncidentReport}
      labels={{ fixHeading: "推荐处置方案" }}
    />
  );
}
