"use client";

import { AgentPlan } from "@matt-ui/motion";
import { PLANNER_API_RESPONSE, toAgentPlanData } from "./data";

export default function AgentPlanAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <AgentPlan
        title="故障排查执行计划"
        data={PLANNER_API_RESPONSE}
        adapter={toAgentPlanData}
        onRun={() => {}}
        labels={{
          run: "开始排查",
          draftHint: "支持调整排查顺序",
        }}
      />
    </div>
  );
}
