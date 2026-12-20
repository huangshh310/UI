"use client";

import { AgentLoop } from "@matt-ui/motion";
import { PIPELINE_API_RESPONSE, toAgentLoopData } from "./data";

export default function AgentLoopAdapterDemo() {
  return (
    <div className="w-full max-w-[860px]">
      <AgentLoop
        title="Release pipeline"
        subtitle={PIPELINE_API_RESPONSE.runId}
        data={PIPELINE_API_RESPONSE}
        adapter={toAgentLoopData}
        formatTime={(ms) => `${(ms / 1000).toFixed(1)}s`}
        labels={{
          iteration: (count) => `第 ${count} 轮`,
          tokens: (value) => `${value} tok`,
        }}
      />
    </div>
  );
}
