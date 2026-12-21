"use client";

import { AgentCircuit } from "@matt-ui/motion";
import { RAW_ORCHESTRATOR_RUN, toAgentCircuit } from "./data";

export default function AgentCircuitAdapterDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <AgentCircuit
        data={RAW_ORCHESTRATOR_RUN}
        adapter={toAgentCircuit}
        at={Number.POSITIVE_INFINITY}
        formatDuration={(ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms} ms`)}
        labels={{
          title: "Agent circuit",
          startedFrom: (time) => `from ${time}`,
          callsSummary: (count, total) => `${count} calls · ${total}`,
        }}
      />
    </div>
  );
}
