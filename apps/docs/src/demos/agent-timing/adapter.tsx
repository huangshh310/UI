"use client";

import { AgentTiming, type AgentTimingEvent } from "@matt-ui/ui";
import { useState } from "react";
import { EXECUTION_TRACE_RESPONSE, toAgentTimingData } from "./data";

export default function AgentTimingAdapterDemo() {
  const [selected, setSelected] = useState<AgentTimingEvent | null>(null);
  return (
    <div className="mx-auto grid w-full max-w-[720px] gap-2">
      <AgentTiming
        title={`Trace · ${EXECUTION_TRACE_RESPONSE.runId}`}
        data={EXECUTION_TRACE_RESPONSE}
        adapter={toAgentTimingData}
        formatValue={(sec) => `${sec.toFixed(1)}s`}
        labels={{
          thinking: "Thinking",
          tool: "Tool",
          waiting: "Waiting",
          waitingForYou: "Needs confirmation",
          idle: "Idle",
          handoff: "Handoff",
          inProgress: "Running",
          now: "now",
          toolCalls: (count) => `${count} tool calls`,
          handoffAt: (time) => `Handoff at ${time}`,
          startedAt: (time) => `started at ${time}`,
          timeRange: (start, end, duration) => `${start} - ${end} · ${duration}`,
          durationSeconds: (sec) => `${Math.round(sec * 10) / 10}s`,
        }}
        onEventSelect={setSelected}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">
        {selected
          ? selected.kind === "segment"
            ? `Segment: ${selected.participant.name} · ${selected.segment.label ?? selected.segment.state}`
            : `Handoff: ${selected.from.name} -> ${selected.to.name}`
          : ""}
      </output>
    </div>
  );
}
