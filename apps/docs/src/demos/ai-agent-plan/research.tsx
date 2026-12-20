"use client";

import { AiAgentPlan, type AiPlanStep } from "@matt-ui/motion";
import { useState } from "react";
import { advanceDemoSteps, RESEARCH_PLAN_STEPS } from "./data";

export default function AiAgentPlanResearchDemo() {
  const [steps, setSteps] = useState<AiPlanStep[]>(RESEARCH_PLAN_STEPS);

  return (
    <div className="w-full max-w-2xl">
      <AiAgentPlan
        variant="timeline"
        title="深度设计调研管线"
        subtitle="Research Agent · 3 个工具调用"
        data={steps}
        onStepAdvance={() => setSteps((prev) => advanceDemoSteps(prev))}
        onReset={() => setSteps(RESEARCH_PLAN_STEPS)}
      />
    </div>
  );
}
