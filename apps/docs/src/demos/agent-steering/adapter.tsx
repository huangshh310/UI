"use client";

import { AgentSteering } from "@matt-ui/motion";
import { PIPELINE_API_PAYLOAD, toAgentSteeringData } from "./data";

export default function AgentSteeringAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[460px]">
      <AgentSteering
        title="Release Pipeline"
        data={PIPELINE_API_PAYLOAD}
        adapter={toAgentSteeringData}
        formatValue={(ms) => `${(ms / 1000).toFixed(1)} sec`}
        labels={{
          running: "Running",
          paused: "Paused",
          done: "Completed",
          stepProgress: (current, total) => `Step ${current} of ${total}`,
          stepTotal: (total) => `${total} steps`,
          queueTitle: "Up next",
          interrupt: "Run now",
          hintQueue: "Queue next",
          hintInterrupt: "Run now",
          defaultPlaceholder: "Add steering instruction…",
        }}
        onQueue={() => {}}
        onInterrupt={() => {}}
      />
    </div>
  );
}
