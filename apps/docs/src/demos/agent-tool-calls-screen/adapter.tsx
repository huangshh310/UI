"use client";

import { AgentToolCallsScreen, type AgentToolCallsData } from "@matt-ui/screens";
import { RAW_TOOL_TELEMETRY_PAYLOAD, type RawToolTelemetryPayload } from "./data";

const adaptToolTelemetry = (raw: RawToolTelemetryPayload): AgentToolCallsData => ({
  title: raw.workspaceName,
  subtitle: "通过 adapter 将外部工具网关遥测数据转换为组织图与调用日志",
  agent: {
    id: "adapted-agent",
    name: raw.agentTitle,
    role: "中心执行节点",
    model: raw.agentModel,
  },
  tools: raw.connectors.map((connector) => ({
    id: connector.key,
    name: connector.label,
    category: connector.group,
    status: connector.state,
    callsCount: connector.hits,
    errorMessage: connector.err,
  })),
  calls: raw.records.map((rec) => ({
    id: rec.seq,
    toolId: rec.connectorKey,
    toolName: rec.connectorLabel,
    method: rec.fn,
    timestamp: rec.at,
    durationMs: rec.ms,
    status: rec.ok ? "success" : "failed",
    input: rec.args,
    output: rec.result,
  })),
});

export default function AgentToolCallsScreenAdapterDemo() {
  return (
    <AgentToolCallsScreen
      data={RAW_TOOL_TELEMETRY_PAYLOAD}
      adapter={adaptToolTelemetry}
      labels={{ resolveFailureAction: "快速排查修复" }}
    />
  );
}
