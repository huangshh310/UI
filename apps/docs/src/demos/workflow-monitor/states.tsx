"use client";

import { WorkflowMonitor } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { WORKFLOW_MONITOR_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function WorkflowMonitorStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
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
      <WorkflowMonitor
        data={status === "empty" ? undefined : WORKFLOW_MONITOR_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "浏览器沙盒会话连接中断，请点击重试。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
