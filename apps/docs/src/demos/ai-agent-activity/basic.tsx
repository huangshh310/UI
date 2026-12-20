"use client";

import { AiAgentActivity } from "@matt-ui/motion";
import { BASIC_ACTIVITIES } from "./data";

export default function AiAgentActivityBasicDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiAgentActivity
        title="构建轨迹"
        agentName="UI Agent"
        showTypeBadge
        isRunning
        data={BASIC_ACTIVITIES}
      />
    </div>
  );
}
