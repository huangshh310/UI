"use client";

import { HandoffSwimlanes } from "@matt-ui/ui";
import { useState } from "react";
import { toHandoffSwimlanesData, WORKFLOW_DAG_RESPONSE } from "./data";

export default function HandoffSwimlanesAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <HandoffSwimlanes
        title={WORKFLOW_DAG_RESPONSE.runName}
        data={WORKFLOW_DAG_RESPONSE}
        adapter={toHandoffSwimlanesData}
        onApprove={(task) => setMessage(`Approved: ${task.title}`)}
        onReject={(task) => setMessage(`Rejected: ${task.title}`)}
        labels={{
          runStatus: {
            idle: "Idle",
            running: "Running",
            waiting: "Needs approval",
            done: "Done",
            failed: "Failed",
          },
          taskStatus: {
            queued: "Queued",
            active: "Running",
            waiting: "Pending",
            done: "Done",
            failed: "Failed",
            skipped: "Skipped",
          },
          laneKind: { person: "Person", agent: "Agent", tool: "Tool" },
          taskKind: { task: "Task", gate: "Gate", start: "Start", end: "End" },
          from: "From",
          to: "Next",
          approve: "Approve",
          reject: "Reject",
          statTasks: "Tasks",
          statDone: "Completed",
          statHandedIn: "Incoming",
          statHandedOut: "Outgoing",
        }}
      />
      {message && <output className="text-xs text-muted-foreground">{message}</output>}
    </div>
  );
}
