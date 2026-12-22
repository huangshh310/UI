"use client";

import { AgentHqScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_HQ_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentHqScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentHqScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_HQ_SAMPLE_DATA}
        onSelectAgent={(agent) => setLastEvent(`已打开智能体详情抽屉：${agent.name}`)}
        onSignOff={(deliverable) => setLastEvent(`已签批确认交付项：${deliverable.title}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
