"use client";

import { AgentActivityScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_ACTIVITY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentActivityScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentActivityScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_ACTIVITY_SAMPLE_DATA}
        onUndoActivity={(entry) => setLastEvent(`已触发撤销：${entry.summary}（${entry.appName}）`)}
        onAppFilterChange={(appId) => setLastEvent(`已切换应用筛选：${appId}`)}
        onApprovalModeChange={(mode) => setLastEvent(`已切换授权方式筛选：${mode}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
