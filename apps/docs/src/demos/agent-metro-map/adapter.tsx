"use client";

import { AgentMetroMap, type MetroSelection } from "@matt-ui/motion";
import { useState } from "react";
import { PIPELINE_API_RESPONSE, toMetroMap } from "./data";

export default function AgentMetroMapAdapterDemo() {
  const [selection, setSelection] = useState<MetroSelection>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-2">
      <AgentMetroMap
        title="Release pipeline"
        data={PIPELINE_API_RESPONSE}
        adapter={toMetroMap}
        selection={selection}
        onSelectionChange={setSelection}
        onApprove={(station) => setMessage(`Approved ${station.label}`)}
        labels={{
          stateWaiting: "Needs review",
          stateFailed: "Failed",
          stateCurrent: "Train here",
          statePassed: "Passed",
          stateUpcoming: "Upcoming",
          interchange: "Interchange",
          passingLines: (names) => `${names} lines`,
          lineIdle: "Not started",
          lineDone: "Arrived",
          linePosition: (station, stop, total) => `at ${station}, stop ${stop} of ${total}`,
          stopOf: (stop, total) => `Stop ${stop} / ${total}`,
          currentStop: "Now",
          approve: "Approve",
          reject: "Reject",
          closeDetail: "Close details",
          stationDetail: (label) => `${label} station details`,
          lineDetail: (name) => `${name} line details`,
        }}
      />
      <output className="min-h-4 px-1 text-xs text-muted-foreground">
        {message ||
          (selection
            ? `Selected ${"station" in selection ? selection.station.label : selection.line.name}`
            : "")}
      </output>
    </div>
  );
}
