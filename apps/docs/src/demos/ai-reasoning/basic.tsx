"use client";

import { AiReasoning } from "@matt-ui/motion";
import { KYOTO_TRIP_STEPS } from "./data";

export default function AiReasoningBasicDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <AiReasoning data={KYOTO_TRIP_STEPS} duration="2.0s" tokens="486 tok" defaultExpanded />
      <AiReasoning
        data={KYOTO_TRIP_STEPS}
        variant="inline"
        defaultExpanded={false}
        title="已思考 1.8s"
        duration="1.8s"
        tokens="312 tok"
      />
    </div>
  );
}
