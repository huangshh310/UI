"use client";

import { ToolCallsNetwork, type NetworkFilterKey } from "@matt-ui/motion";
import { useState } from "react";
import { TRACE_SPANS, toNetworkData } from "./data";

export default function ToolCallsNetworkAdapter() {
  const [filter, setFilter] = useState<NetworkFilterKey>("all");

  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolCallsNetwork
        data={TRACE_SPANS}
        adapter={toNetworkData}
        title="Trace spans"
        filter={filter}
        onFilterChange={setFilter}
        labels={{
          filterAll: "All",
          filterTool: "Tools",
          filterErrors: "Errors",
          filterRetries: "Retries",
          searchLabel: "Filter calls",
          searchPlaceholder: "Filter by name or agent…",
          callCount: (count) => `${count} calls`,
          failedCount: (count) => `${count} failed`,
          totalSpan: (value) => `Span ${value}`,
        }}
      />
    </div>
  );
}
