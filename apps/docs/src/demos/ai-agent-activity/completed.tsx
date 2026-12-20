"use client";

import { AiAgentActivity, AiAgentActivityHeader, AiAgentActivityTimeline } from "@matt-ui/motion";
import { COMPLETED_ACTIVITIES } from "./data";

export default function AiAgentActivityCompletedDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiAgentActivity variant="glass" collapsible data={COMPLETED_ACTIVITIES} isRunning={false}>
        <AiAgentActivityHeader title="发布检查" agentName="Release Bot" />
        <AiAgentActivityTimeline />
      </AiAgentActivity>
    </div>
  );
}
