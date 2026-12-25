"use client";

import { MultiAgentRun } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { SPRING_LAUNCH_DONE_SAMPLE } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "加载失败" },
];

export default function MultiAgentRunStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {STATUS_ITEMS.map((item) => (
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
      <MultiAgentRun
        data={status === "empty" ? undefined : SPRING_LAUNCH_DONE_SAMPLE}
        status={status}
        height={260}
        error={status === "error" ? "多智能体执行日志通道断开，请点击重试恢复连接。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
