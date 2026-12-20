"use client";

import { AgentFleet } from "@matt-ui/motion";
import { useState } from "react";
import { FLEET_API_RESPONSE, toAgentFleetData } from "./data";

export default function AgentFleetAdapterDemo() {
  const [log, setLog] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[640px] gap-2">
      <AgentFleet
        title={`Cluster · ${FLEET_API_RESPONSE.cluster}`}
        data={FLEET_API_RESPONSE}
        adapter={toAgentFleetData}
        formatValue={(amount) => `€${amount.toFixed(2)}`}
        labels={{
          statusRunning: "Running",
          statusDone: "Done",
          statusWaiting: "Pending",
          summaryCounts: (leads, sub) => `${leads} squads / ${sub} workers`,
          summaryRunning: (count) => `${count} active`,
          summaryWaiting: (count) => `${count} pending`,
          progressWaiting: (count) => `${count} awaiting approval`,
          progressDone: (count) => `${count} completed`,
          shortcutWaiting: "Review",
          promptWaiting: "Approval required",
          approve: "Approve",
          reject: "Reject",
        }}
        onResolve={(agent, action) => setLog(`${agent.name}: ${action}`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{log}</output>
    </div>
  );
}
