"use client";

import { ReasoningSummary } from "@matt-ui/ui";
import { RAW_TRACE_RESPONSE, toReasoningSummary } from "./data";

export default function ReasoningSummaryAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[460px]">
      <ReasoningSummary
        data={RAW_TRACE_RESPONSE}
        adapter={toReasoningSummary}
        kinds={{
          search: { label: "Search", color: "#f04438" },
          analyze: { label: "Analyze", color: "#e8b000" },
          code: { label: "Code", color: "#5fc88a" },
        }}
        labels={{
          elapsed: "Thought for",
          sourcesSummary: (count) => `Reviewed ${count} sources`,
          stepsSummary: (count) => `${count} steps`,
          expandSteps: "Show steps",
          modelSteps: (count) => `${count} steps`,
          defaultRole: "Reasoning",
        }}
        agent={{ id: "trace-adapter" }}
      />
    </div>
  );
}
