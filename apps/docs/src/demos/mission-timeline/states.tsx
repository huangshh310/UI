"use client";

import { MissionTimeline } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { MISSION_TIMELINE_SAMPLE_DATA } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function MissionTimelineStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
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
      <MissionTimeline
        data={status === "empty" ? undefined : MISSION_TIMELINE_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "任务时间轴事件流连接中断，请重试拉取最新快照。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
