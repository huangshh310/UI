"use client";

import { AgentTimeSplit, type TimeSlice } from "@matt-ui/ui";
import { useState } from "react";
import { TELEMETRY_RESPONSE, toTimeSlices } from "./data";

export default function AgentTimeSplitAdapterDemo() {
  const [selected, setSelected] = useState<TimeSlice | null>(null);
  return (
    <div className="mx-auto grid w-full max-w-[500px] gap-2">
      <AgentTimeSplit
        title={`Pipeline · ${TELEMETRY_RESPONSE.agent}`}
        data={TELEMETRY_RESPONSE}
        adapter={toTimeSlices}
        palette={[
          "var(--ui-info)",
          "var(--ui-success)",
          "var(--ui-warning)",
          "var(--ui-muted-foreground)",
        ]}
        formatValue={(ms) => `${Math.round(ms / 1000)}s`}
        labels={{
          action: "Inspect",
          listLabel: (title, total) => `${title}: ${total}`,
        }}
        onSliceSelect={setSelected}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">
        {selected ? `Selected: ${selected.label} (${selected.ms / 1000}s)` : ""}
      </output>
    </div>
  );
}
