"use client";

import { AgentInboxBoardScreen, type AgentInboxBoardData } from "@matt-ui/screens";
import { RAW_AGENT_QUEUE_SNAPSHOT, type RawAgentQueueSnapshot } from "./data";

const adaptAgentQueueSnapshot = (raw: RawAgentQueueSnapshot): AgentInboxBoardData => ({
  title: raw.workspaceBoard,
  subtitle: "通过 adapter 将调度队列原始工单映射为三列智能体任务看板",
  tasks: raw.items.map((item) => ({
    id: item.ticket,
    code: item.ticket,
    title: item.name,
    column: item.lane,
    agentId: item.botKey,
    agentName: item.botLabel,
    riskLevel: item.severity,
    updatedAt: "刚刚同步",
    durationMs: item.elapsed,
    summary: item.brief,
    risks: item.severity === "high" ? ["高危运维操作，执行前需二次核验影响范围"] : [],
    logs: [
      {
        id: `${item.ticket}-log-1`,
        timestamp: "02:10:05",
        level: item.severity === "high" ? "warn" : "info",
        message: `任务 ${item.ticket} 已由 ${item.botLabel} 完成状态上报`,
      },
    ],
  })),
});

export default function AgentInboxBoardScreenAdapterDemo() {
  return (
    <AgentInboxBoardScreen
      data={RAW_AGENT_QUEUE_SNAPSHOT}
      adapter={adaptAgentQueueSnapshot}
      labels={{ columnNeedsYou: "待人工签批" }}
    />
  );
}
