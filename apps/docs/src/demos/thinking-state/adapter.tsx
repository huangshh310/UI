"use client";

import { ThinkingState } from "@matt-ui/motion";
import { REASONING_EVENTS, toThinkingSteps } from "./data";

export default function ThinkingStateAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[30rem]">
      <ThinkingState
        data={REASONING_EVENTS}
        adapter={toThinkingSteps}
        stepMs={900}
        loop
        labels={{
          thinking: (sec) => `Thinking for ${sec}s`,
          thought: (sec) => `Thought for ${sec}s`,
          done: "Done",
          moreSources: (count) => `+${count} more`,
          lessSources: "Show less",
        }}
      />
    </div>
  );
}
