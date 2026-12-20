"use client";

import { WorkflowRunTimeline } from "@matt-ui/motion";
import { ORCHESTRATOR_RUNS_RESPONSE, toWorkflowTimelineData } from "./data";

const enDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export default function WorkflowRunTimelineAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <WorkflowRunTimeline
        title="Workflow execution timeline"
        data={ORCHESTRATOR_RUNS_RESPONSE}
        adapter={toWorkflowTimelineData}
        formatDate={(ms) => enDate.format(new Date(ms))}
        labels={{
          summary: (active, upcoming) => `${active} runs · ${upcoming} scheduled`,
          needsYou: "Needs review",
          failed: "Failed",
          lookup: "Lookup",
          agent: "Agent",
          approval: "Approval",
          action: "Action",
          wait: "Wait",
          record: "Record",
        }}
      />
    </div>
  );
}
