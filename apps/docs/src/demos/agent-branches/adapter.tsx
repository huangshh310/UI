"use client";

import { AgentBranches } from "@matt-ui/ui";
import { toAgentBranchesData, TRACE_REPLAY_RESPONSE } from "./data";

export default function AgentBranchesAdapterDemo() {
  return (
    <div className="w-full max-w-[48rem]">
      <AgentBranches
        title="RFC Research Run"
        data={TRACE_REPLAY_RESPONSE}
        adapter={toAgentBranchesData}
        defaultPlaying={false}
        defaultTime={16}
        window={26}
        contextLimit={128000}
        labels={{
          play: "Play",
          pause: "Pause",
          completed: "Completed",
          mainAgentWorking: "Main agent active",
          subAgentsWorking: (count) => `${count} sub-agents active`,
          contextHeading: "Context usage",
          windowLimit: (limit) => `${limit} / window`,
          now: "Now",
          notStarted: "Not started",
          failed: "Failed",
          tokenUsage: (used, limit, over) =>
            `${used} / ${limit} tokens${over ? ", over limit" : ""}`,
          agentButtonLabel: (name, done) => `${name}, ${done ? "completed" : "working"}`,
        }}
      />
    </div>
  );
}
