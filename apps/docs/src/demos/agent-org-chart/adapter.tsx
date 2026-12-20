"use client";

import { AgentOrgChart } from "@matt-ui/motion";
import { useState } from "react";
import { DIRECTORY_API_RESPONSE, toOrgChart } from "./data";

export default function AgentOrgChartAdapterDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentOrgChart
        title="Support org"
        data={DIRECTORY_API_RESPONSE}
        adapter={toOrgChart}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
        onApprove={(escalation) => setMessage(`Approved ${escalation.id}`)}
        labels={{
          waitingCount: (count) => `${count} pending`,
          summary: (people, working, agents) => `${people} people · ${working}/${agents} active`,
          escalationAnnounce: (from, to) => `${from} escalated to ${to}`,
          requestConfirm: (from) => `${from} needs approval`,
          managesPeople: (count) => `Manages ${count}`,
          ownsAgents: (count) => `Owns ${count} agents`,
          independent: "Individual contributor",
          defaultRole: "Member",
          defaultModel: "Agent",
          statusWorking: "Working",
          statusWaiting: "Waiting",
          statusIdle: "Idle",
          reportsTo: "Reports to",
          owner: "Owner",
          currentTask: "Now",
          subAgents: (count) => `${count} sub-agents`,
          toolsTitle: "Tools",
          approve: "Approve",
          closeDetail: "Close details",
        }}
      />
      <output className="min-h-4 px-1 text-xs text-muted-foreground">
        {message || (selectedId ? `Selected ${selectedId}` : "")}
      </output>
    </div>
  );
}
