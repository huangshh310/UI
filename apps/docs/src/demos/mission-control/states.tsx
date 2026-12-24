"use client";

import { MissionControl } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { MISSION_CONTROL_BASE_NOW, MISSION_CONTROL_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function MissionControlStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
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
      <MissionControl
        data={status === "empty" ? undefined : MISSION_CONTROL_SAMPLE_DATA}
        status={status}
        now={MISSION_CONTROL_BASE_NOW}
        error={status === "error" ? "智能体总控调度总线连接超时，请点击重试。" : undefined}
        onRetry={() => setStatus("success")}
        label="多智能体总控台（状态切换）"
      />
    </div>
  );
}
