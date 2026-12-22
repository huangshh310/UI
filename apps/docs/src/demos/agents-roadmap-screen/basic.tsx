"use client";

import { AgentsRoadmapScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENTS_ROADMAP_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentsRoadmapScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentsRoadmapScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENTS_ROADMAP_SAMPLE_DATA}
        defaultSelectedTaskId="rm-canary-25"
        onStatusFilterChange={(status) => setLastEvent(`切换路线图状态筛选：${status}`)}
        onAgentFilterChange={(agentId) => setLastEvent(`筛选负责智能体：${agentId}`)}
        onSelectTask={(task) => setLastEvent(`查看路线图任务：${task.title}`)}
        onUnblockTask={(task) => setLastEvent(`已执行解除阻塞 / 放行：${task.title}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
