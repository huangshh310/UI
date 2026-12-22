"use client";

import { AgentInboxBoardScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_INBOX_BOARD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentInboxBoardScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentInboxBoardScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_INBOX_BOARD_SAMPLE_DATA}
        onSelectTask={(taskId) =>
          setLastEvent(taskId ? `已展开任务审阅面板：${taskId}` : "已收起任务审阅面板")
        }
        onApproveTask={(task) => setLastEvent(`已批准智能体任务：${task.title}`)}
        onRetryTask={(task) => setLastEvent(`已触发任务重试：${task.title}`)}
        onOpenTask={(task) => setLastEvent(`已打开任务产物：${task.artifact?.name ?? task.title}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
