"use client";

import { AgentRecap } from "@matt-ui/ui";
import { AUTOMATION_RUNS, toRecapItems } from "./data";

export default function AgentRecapAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[804px]">
      <AgentRecap
        title="While you were away"
        data={AUTOMATION_RUNS}
        adapter={toRecapItems}
        since="2026-12-12T18:40"
        until="2026-12-13T08:10"
        locale="en-US"
        replay={0}
        onAction={() => {}}
        labels={{
          kind: { needs: "Needs you", failed: "Failed", done: "Done" },
          laneEmpty: (kind) => `No ${kind.toLowerCase()} runs`,
          sincePrefix: "Since",
          sinceSuffix: "",
          duration: (hours, minutes) => `${hours}h ${minutes}m`,
          retryItem: "Retry",
          review: "View",
          fixed: "Fixed",
          actionName: (action, title) => `${action}: ${title}`,
        }}
      />
    </div>
  );
}
