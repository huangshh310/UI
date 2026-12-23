"use client";

import { AgentActivityScreen, type AgentActivityScreenData } from "@matt-ui/screens";
import { RAW_AUDIT_STREAM_PAYLOAD, type RawAuditStreamPayload } from "./data";

const adaptAuditStream = (raw: RawAuditStreamPayload): AgentActivityScreenData => ({
  title: raw.title,
  subtitle: "通过 adapter 将业务审计事件载荷映射为按日期分组的自然语言行为时间流",
  entries: raw.records.map((item, index) => ({
    id: item.eventId,
    dateGroup: item.dayLabel,
    dateOrder: index,
    timeLabel: item.at,
    summary: item.actionText,
    appId: item.appCode,
    appName: item.appTitle,
    approvalMode: item.authType,
    approverName: item.grantedBy,
    canUndo: item.reversible,
    undoWindowLabel: item.reversible ? "30 分钟内可撤销" : undefined,
  })),
});

export default function AgentActivityScreenAdapterDemo() {
  return (
    <AgentActivityScreen
      data={RAW_AUDIT_STREAM_PAYLOAD}
      adapter={adaptAuditStream}
      labels={{ undoAction: "立即回滚" }}
    />
  );
}
