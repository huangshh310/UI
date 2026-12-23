"use client";

import { AgentHandoffsScreen, type AgentHandoffsData } from "@matt-ui/screens";
import { RAW_RUN_HANDOFF_TRACE, type RawRunHandoffTrace } from "./data";

const adaptRunHandoffTrace = (raw: RawRunHandoffTrace): AgentHandoffsData => ({
  title: raw.viewTitle,
  subtitle: "通过 adapter 将内部执行轨迹映射为水平参与者泳道与内嵌审批视图",
  runId: raw.execId,
  participants: raw.lanes.map((lane) => ({
    id: lane.code,
    name: lane.title,
    role: lane.category,
  })),
  handoffs: raw.transfers.map((transfer) => ({
    id: transfer.id,
    sequence: transfer.step,
    fromId: transfer.sender,
    toId: transfer.receiver,
    title: transfer.label,
    payloadSummary: transfer.digest,
    contextPayload: transfer.rawJson,
    durationMs: transfer.elapsedMs,
    timestamp: transfer.time,
    status: transfer.needsApproval ? "pending_approval" : "completed",
    approvalReason: transfer.needsApproval
      ? "条款变动超过自动放行阈值，需复核专员拍板。"
      : undefined,
  })),
});

export default function AgentHandoffsScreenAdapterDemo() {
  return (
    <AgentHandoffsScreen
      data={RAW_RUN_HANDOFF_TRACE}
      adapter={adaptRunHandoffTrace}
      labels={{ approveHandoff: "确认放行" }}
    />
  );
}
