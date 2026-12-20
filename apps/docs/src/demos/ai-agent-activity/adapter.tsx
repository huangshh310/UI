"use client";

import { AiAgentActivity } from "@matt-ui/motion";
import { TRACE_API_RESPONSE, toActivityData } from "./data";

export default function AiAgentActivityAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiAgentActivity
        title="Execution Trace"
        agentName="Verifier"
        showTypeBadge
        data={TRACE_API_RESPONSE}
        adapter={toActivityData}
        formatValue={(ms) => `${ms} ms`}
        labels={{
          running: "Running",
          completedSummary: (completed, total) => `${completed} / ${total} completed`,
          expandAll: "Expand all",
          collapseAll: "Collapse all",
          outputLabel: "Output",
          typeLabels: { searching: "Search", api_request: "HTTP" },
        }}
      />
    </div>
  );
}
