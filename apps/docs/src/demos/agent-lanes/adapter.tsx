"use client";

import { AgentLanes } from "@matt-ui/motion";
import { useState } from "react";
import { SCHEDULE_API_RESPONSE, toAgentLanesData } from "./data";

export default function AgentLanesAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[760px] gap-2">
      <AgentLanes
        title="Execution Lanes"
        data={SCHEDULE_API_RESPONSE}
        adapter={toAgentLanesData}
        now={0}
        span={SCHEDULE_API_RESPONSE.windowMinutes * 60000}
        formatValue={(ms) => `${Math.max(1, Math.round(ms / 60000))}m`}
        labels={{
          statusDone: "Done",
          statusRunning: "Running",
          statusWaiting: "Pending",
          statusFailed: "Failed",
          agentIdle: "Idle",
          runningCount: (count) => `${count} running`,
          waitingCount: (count) => `${count} pending`,
          windowSpan: (duration) => `Last ${duration}`,
          nowTick: "Now",
          approve: "Approve",
          reject: "Reject",
          openAction: "Inspect",
        }}
        onApprove={(task) => setMessage(`Approved: ${task.title}`)}
        onReject={(task) => setMessage(`Rejected: ${task.title}`)}
        onOpen={(task) => setMessage(`Opened: ${task.title}`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
