"use client";

import { HandoffRelay } from "@matt-ui/ui";
import { RELAY_TRACE_RESPONSE, toHandoffRelayData } from "./data";

export default function HandoffRelayAdapterDemo() {
  return (
    <HandoffRelay
      title="Agent relay"
      task={RELAY_TRACE_RESPONSE.runTitle}
      data={RELAY_TRACE_RESPONSE}
      adapter={toHandoffRelayData}
      defaultTime={5200}
      autoPlay={false}
      formatCost={(amount) => `US$${amount.toFixed(2)}`}
      formatDuration={(ms) => `${(ms / 1000).toFixed(1)}s`}
      labels={{
        status: { waiting: "Waiting", working: "Working", done: "Done" },
        endStatus: { approved: "Approved", failed: "Failed" },
        agentOrder: (index, total) => `Agent ${index} / ${total}`,
        from: "From",
        to: "To",
        heldDuration: "Held",
        stepCount: "Steps",
        cost: "Cost",
        jumpTo: (time) => `Jump to ${time}`,
        summary: (duration, count) => `${duration} · ${count} handoffs`,
        pausedAt: (time) => `Paused at ${time}`,
        replay: "Replay",
        pause: "Pause",
        resume: "Resume",
      }}
    />
  );
}
