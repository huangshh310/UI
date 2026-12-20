"use client";

import { AiAgentPlan } from "@matt-ui/motion";
import { toAiAgentPlanData, WORKFLOW_PLAN_API_RESPONSE } from "./data";

export default function AiAgentPlanAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiAgentPlan
        title="Release Verification Plan"
        subtitle="CI Orchestrator"
        data={WORKFLOW_PLAN_API_RESPONSE}
        adapter={toAiAgentPlanData}
        formatValue={(ms) => `${ms} ms`}
        labels={{
          progressSummary: (done, total, pct) => `${done} / ${total} steps · ${pct}%`,
          footerRunning: "Tracking live tool execution",
          footerFinished: "All steps verified",
          advance: "Advance step",
          reset: "Reset plan",
        }}
        onStepAdvance={() => {}}
      />
    </div>
  );
}
