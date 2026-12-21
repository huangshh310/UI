"use client";

import { RunTrace } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { REFUND_APPROVED_RUN, REFUND_DENIED_RUN, REFUND_WAITING_RUN } from "./run-waterfall.data";

type Decision = "waiting" | "approved" | "denied";

export default function TraceRunWaterfallDemo() {
  const [decision, setDecision] = useState<Decision>("waiting");

  const data =
    decision === "waiting"
      ? REFUND_WAITING_RUN
      : decision === "approved"
        ? REFUND_APPROVED_RUN
        : REFUND_DENIED_RUN;

  return (
    <div className="flex w-full flex-col gap-3">
      <RunTrace
        data={data}
        rows={9}
        onApprove={() => setDecision("approved")}
        onDeny={() => setDecision("denied")}
      />
      {decision !== "waiting" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setDecision("waiting")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>重置审批状态</span>
          </button>
        </div>
      )}
    </div>
  );
}
