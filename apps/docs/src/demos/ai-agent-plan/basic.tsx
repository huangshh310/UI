"use client";

import { AiAgentPlan, type AiPlanStep } from "@matt-ui/motion";
import { useState } from "react";
import { advanceDemoSteps, TRAVEL_PLAN_STEPS } from "./data";

export default function AiAgentPlanBasicDemo() {
  const [steps, setSteps] = useState<AiPlanStep[]>(TRAVEL_PLAN_STEPS);

  return (
    <div className="w-full max-w-2xl">
      <AiAgentPlan
        subtitle="Matt Pro · Autonomous"
        data={steps}
        onStepAdvance={() => setSteps((prev) => advanceDemoSteps(prev))}
        onReset={() => setSteps(TRAVEL_PLAN_STEPS)}
      />
    </div>
  );
}
