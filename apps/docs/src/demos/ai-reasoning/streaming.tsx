"use client";

import { AiReasoning, type AiReasoningPhase } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { KYOTO_TRIP_STEPS, STREAMING_STEPS } from "./data";

export default function AiReasoningStreamingDemo() {
  const [phase, setPhase] = useState<AiReasoningPhase>("thinking");
  const thinking = phase === "thinking";

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-3">
      <AiReasoning
        data={thinking ? STREAMING_STEPS : KYOTO_TRIP_STEPS}
        variant="ghost"
        phase={phase}
        duration={thinking ? "1.4s" : "3.1s"}
        tokens={thinking ? "214 tok…" : "612 tok"}
        defaultExpanded
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => setPhase(thinking ? "completed" : "thinking")}
      >
        切换为{thinking ? "已完成态" : "推理中态"}
      </Button>
    </div>
  );
}
