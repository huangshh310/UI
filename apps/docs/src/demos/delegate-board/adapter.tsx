"use client";

import { DelegateBoard } from "@matt-ui/motion";
import { useState } from "react";
import { DISPATCH_API_RESPONSE, toDelegateBoardData, type DispatchQueueApiResponse } from "./data";

export default function DelegateBoardAdapterDemo() {
  const [payload, setPayload] = useState<DispatchQueueApiResponse>(DISPATCH_API_RESPONSE);

  return (
    <div className="mx-auto w-full max-w-[756px]">
      <DelegateBoard
        title="Release Queue"
        data={payload}
        adapter={toDelegateBoardData}
        formatValue={(v) => `$${v.toFixed(2)}`}
        labels={{
          autoToggle: "Auto",
          autoHint: "New tasks go to whoever is free first",
          manualHint: "Drag a task onto an agent",
          unassigned: "Unassigned",
          allAssigned: "All tasks assigned",
          agents: "Agents",
          queueCost: (c) => `${c} in queues`,
          ratePerMinute: (r) => `${r}/min`,
          estimateMinutes: (m) => `~${m} min`,
          free: "Free",
          busyMinutes: (m) => `Busy · ${m} min`,
          busyUntil: (t) => `Busy until ${t}`,
        }}
        onAssign={(taskId, agentId) =>
          setPayload((prev) => ({
            ...prev,
            backlog: prev.backlog.map((item) =>
              item.ticketId === taskId ? { ...item, assignedWorkerId: agentId } : item,
            ),
          }))
        }
      />
    </div>
  );
}
