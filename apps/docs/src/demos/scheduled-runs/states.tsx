"use client";

import { ScheduledRuns, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SCHEDULE_DAYS, SCHEDULE_SESSIONS, SCHEDULED_TASKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ScheduledRunsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[46rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ScheduledRuns
        title="智能体定时调度"
        status={status}
        data={status === "success" ? SCHEDULED_TASKS : undefined}
        days={SCHEDULE_DAYS}
        sessions={SCHEDULE_SESSIONS}
        now={{ day: 0, session: 1 }}
        error="排程服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本周还没有待排程任务" }}
      />
    </div>
  );
}
