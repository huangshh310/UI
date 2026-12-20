"use client";

import { AiReasoning } from "@matt-ui/motion";
import { REASONING_TRACE, toReasoningSteps } from "./data";

const totalSeconds = REASONING_TRACE.reduce((sum, event) => sum + event.elapsed_ms, 0) / 1000;

export default function AiReasoningAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiReasoning
        data={REASONING_TRACE}
        adapter={toReasoningSteps}
        duration={`${totalSeconds.toFixed(1)}s`}
        labels={{
          completed: "Reasoned through the release",
          stepCount: (count) => `${count} steps`,
        }}
        defaultExpanded
      />
    </div>
  );
}
