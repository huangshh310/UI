"use client";

import { AgentFindings } from "@matt-ui/motion";
import { useState } from "react";
import { REVIEW_REPORT, toFindingsData } from "./data";

export default function AgentFindingsAdapterDemo() {
  const [filter, setFilter] = useState<string | null>("w2");

  return (
    <AgentFindings
      className="max-w-[640px]"
      title="Pre-merge review"
      data={REVIEW_REPORT}
      adapter={toFindingsData}
      now={15000}
      filter={filter}
      onFilterChange={setFilter}
      labels={{
        latest: "Latest findings",
        noFindings: "No findings",
        checks: (done, total) => `${done}/${total} checks`,
        status: { running: "Running", done: "Done", paused: "Paused", failed: "Failed" },
        severity: { critical: "Critical", warning: "Warning", note: "Note" },
        clearFilter: (agent) => `Clear filter, showing ${agent} only`,
        relativeTime: (seconds) => (seconds < 5 ? "now" : `${seconds}s`),
      }}
    />
  );
}
