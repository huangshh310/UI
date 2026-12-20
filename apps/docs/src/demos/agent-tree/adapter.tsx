"use client";

import { AgentTree } from "@matt-ui/ui";
import { useState } from "react";
import { toAgentTreeData, WORKFLOW_GRAPH_RESPONSE } from "./data";

export default function AgentTreeAdapterDemo() {
  const [selectedName, setSelectedName] = useState("");
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-2">
      <AgentTree
        title="Incident Audit"
        crumb="Workflows"
        data={WORKFLOW_GRAPH_RESPONSE}
        adapter={toAgentTreeData}
        formatValue={(cost) => `USD ${cost.toFixed(2)}`}
        labels={{
          agentCount: (count) => `${count} agents`,
          statusDone: "Done",
          statusRunning: "Running",
          statusFailed: "Failed",
          statusQueued: "Queued",
          expandChildren: (count) => `+${count} subagents`,
          collapseChildren: (count) => `Hide ${count} subagents`,
          recentLog: (name) => `${name} recent log`,
        }}
        onSelect={(_id, node) => setSelectedName(`${node.name}: ${node.task}`)}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">{selectedName}</output>
    </div>
  );
}
