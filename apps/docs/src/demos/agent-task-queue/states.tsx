"use client";

import { AgentTaskQueue } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { AGENT_TASK_QUEUE_STATIC_SAMPLE } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "加载失败" },
];

export default function AgentTaskQueueStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {STATUS_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={status === item.id ? "primary" : "outline"}
            onClick={() => setStatus(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <AgentTaskQueue
        data={status === "empty" ? undefined : AGENT_TASK_QUEUE_STATIC_SAMPLE}
        status={status}
        error={status === "error" ? "任务调度队列拉取超时，请点击重试恢复同步。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
