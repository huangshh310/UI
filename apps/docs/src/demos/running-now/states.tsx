"use client";

import { RunningNow, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RUNNING_TASKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RunningNowStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex min-h-[26rem] w-full max-w-[36rem] flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <div className="flex w-full justify-end rounded-xl bg-card px-3.5 py-2.5 ring-1 ring-border shadow-xs">
        <RunningNow
          defaultOpen
          status={status}
          data={status === "success" ? RUNNING_TASKS : undefined}
          error="任务调度服务暂时不可用，请稍后重试。"
          onRetry={() => setStatus("success")}
          labels={{ empty: "当前没有后台任务" }}
        />
      </div>
    </div>
  );
}
