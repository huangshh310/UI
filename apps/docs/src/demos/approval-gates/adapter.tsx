"use client";

import { ApprovalGates, type GateDecision } from "@matt-ui/ui";
import { useState } from "react";
import { adaptWorkflowTickets, RAW_WORKFLOW_TICKETS, type WorkflowGateTicket } from "./data";

export default function ApprovalGatesAdapterDemo() {
  const [tickets, setTickets] = useState<WorkflowGateTicket[]>(RAW_WORKFLOW_TICKETS);

  const handleDecide = (id: string, decision: GateDecision) => {
    setTickets((prev) =>
      prev.map((ticket) => (ticket.ticketId === id ? { ...ticket, state: decision } : ticket)),
    );
  };

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ApprovalGates
        title="Security Gates"
        task="Key rotation pipeline"
        live
        data={tickets}
        adapter={adaptWorkflowTickets}
        onDecide={handleDecide}
        labels={{
          pillWaiting: "Awaiting review",
          pillEnded: "Ended",
          statWaiting: "Waiting",
          statDecided: "Decided",
          statRun: "Run",
          runPaused: (steps, openCount) => `Paused – ${steps} step(s) blocked by ${openCount}`,
          runLive: "Running",
          runCompleted: "Completed",
          noPendingLive: "No pending approvals, run resumed.",
          decidedHeading: "Decided",
          approve: "Approve",
          reject: "Reject",
          edit: "Edit",
          cancel: "Cancel",
          saveAndApprove: "Save & approve",
          holdsSingle: (hold) => `Blocks 1 step: ${hold}`,
        }}
      />
    </div>
  );
}
