"use client";

import { AgentQueue, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { createStaticQueueData } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const STATIC_QUEUE = createStaticQueueData();

export default function AgentQueueStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[920px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentQueue
        title="任务队列"
        name="agent-jobs"
        status={status}
        data={status === "success" ? STATIC_QUEUE : undefined}
        error="无法连接队列调度中心，请点击重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前队列空闲，暂无任务与工作槽" }}
      />
    </div>
  );
}
