"use client";

import { AgentCrew } from "@matt-ui/ui";
import { ORCHESTRATOR_API_RESPONSE, toAgentCrewData } from "./data";

export default function AgentCrewAdapterDemo() {
  return (
    <AgentCrew
      className="mx-auto w-full max-w-[760px]"
      title="Canary Rollout Crew"
      data={ORCHESTRATOR_API_RESPONSE}
      adapter={toAgentCrewData}
      formatCost={(amount) => `$${amount.toFixed(2)}`}
      labels={{
        statusActive: "Active",
        statusDone: "Done",
        workingCount: (count) => `${count} working`,
        totalCount: (count) => `${count} agents`,
        cost: "Cost",
        elapsed: "Elapsed",
      }}
    />
  );
}
