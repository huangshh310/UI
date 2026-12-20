"use client";

import { AiSubagents } from "@matt-ui/ui";
import { adaptOrchestratorWorkers, RAW_ORCHESTRATOR_WORKERS } from "./data";

export default function AiSubagentsAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiSubagents
        data={RAW_ORCHESTRATOR_WORKERS}
        adapter={adaptOrchestratorWorkers}
        elapsed="2.6s"
        labels={{
          runningHeadline: (running) => `Running ${running} subagents`,
          completedBadge: (done, total) => `${done} / ${total} done`,
          toolUses: (count) => `${count} tool calls`,
          stepDone: "Done",
          stepRunning: "Running",
        }}
      />
    </div>
  );
}
