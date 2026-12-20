"use client";

import { AiAgentPlan, type AiPlanStep } from "@matt-ui/motion";
import { useState } from "react";
import { advanceDemoSteps, COMPACT_PLAN_STEPS } from "./data";

export default function AiAgentPlanCompactDemo() {
  const [steps, setSteps] = useState<AiPlanStep[]>(COMPACT_PLAN_STEPS);

  return (
    <div className="w-full max-w-xl">
      <AiAgentPlan
        variant="compact"
        title="周度复盘汇报筹备"
        subtitle="Sonnet 4.5 · 自动编排"
        data={steps}
        onStepAdvance={() => setSteps((prev) => advanceDemoSteps(prev))}
        onReset={() => setSteps(COMPACT_PLAN_STEPS)}
      />
    </div>
  );
}
