"use client";

import { AgentRunDetailScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_DETAIL_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentRunDetailScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentRunDetailScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_RUN_DETAIL_SAMPLE_DATA}
        onSelectSpan={(span) => setLastEvent(`已选中时间轴步骤：${span.name}`)}
        onRetrySpan={(span) => setLastEvent(`已触发单步重试：${span.name}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
