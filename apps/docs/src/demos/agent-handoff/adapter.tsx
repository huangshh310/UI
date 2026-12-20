"use client";

import { AgentHandoff } from "@matt-ui/ui";
import { PIPELINE_RESPONSE, toAgentHandoff } from "./data";

export default function AgentHandoffAdapterDemo() {
  return (
    <AgentHandoff
      className="max-w-5xl"
      title="Bug fix pipeline"
      data={PIPELINE_RESPONSE}
      adapter={toAgentHandoff}
      formatCost={(cost) => `US$${cost.toFixed(2)}`}
      labels={{
        summary: (agents, handoffs) => `${agents} agents · ${handoffs} handoffs`,
        status: { idle: "Queued", working: "Running", done: "Done" },
        inProgress: "running…",
        waitingTask: "Waiting for work",
        carried: "Carried over",
        lost: "Dropped",
        emptyLeg: "Nothing was handed over.",
      }}
    />
  );
}
