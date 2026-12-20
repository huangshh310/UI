"use client";

import { AgentGraph } from "@matt-ui/motion";
import { useState } from "react";
import { toAgentGraphData, TRACE_API_RESPONSE } from "./data";

export default function AgentGraphAdapterDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <AgentGraph
      title={`Trace · ${TRACE_API_RESPONSE.service}`}
      data={TRACE_API_RESPONSE}
      adapter={toAgentGraphData}
      now={70000}
      selected={selectedId}
      onSelectedChange={setSelectedId}
      formatValue={(amount) => `USD ${amount.toFixed(2)}`}
      labels={{
        agentCount: (count) => `${count} agents`,
        toolCount: (count) => `${count} tools`,
        callsPerMinute: (count) => `${count} rpm`,
        recentCallsCount: (count) => `${count} calls / min`,
        statusWorking: "Active",
        statusWaiting: "Review",
        closeDetail: "Close detail",
        legendCall: "Call",
        legendResponse: "Response",
        legendWaiting: "Waiting",
        legendError: "Error",
      }}
    />
  );
}
