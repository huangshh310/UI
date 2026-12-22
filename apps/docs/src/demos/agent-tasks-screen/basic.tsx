"use client";

import { AgentTasksScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_TASKS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentTasksScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentTasksScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_TASKS_SAMPLE_DATA}
        onSelectTask={(task) => setLastEvent(`已展开任务过程抽屉：${task.title}`)}
        onOpenArtifact={(artifact) => setLastEvent(`已打开任务产物：${artifact.title}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
