"use client";

import { AgentTrail } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { buildCheckoutTrailStage, type TrailDecision } from "./data";

export default function AgentTrailBasicDemo() {
  const [stage, setStage] = useState(0);
  const [decision, setDecision] = useState<TrailDecision>("none");

  useEffect(() => {
    if (stage >= 5) return;
    const timer = window.setTimeout(() => {
      setStage((prev) => Math.min(5, prev + 1));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const data = buildCheckoutTrailStage(stage, decision);

  const handleReplay = () => {
    setStage(0);
    setDecision("none");
  };

  const handleJumpToGate = () => {
    setStage(5);
    setDecision("none");
  };

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-4 p-4">
      <AgentTrail
        data={data}
        onApprove={() => setDecision("approved")}
        onDecline={() => setDecision("declined")}
      />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={handleReplay}>
          重播演练
        </Button>
        {stage < 5 ? (
          <Button size="sm" variant="ghost" onClick={handleJumpToGate}>
            直达待确认门禁
          </Button>
        ) : null}
      </div>
    </div>
  );
}
