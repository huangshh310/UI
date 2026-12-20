"use client";

import { ScheduleCalendar, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_SCHEDULE_EVENTS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ScheduleCalendarStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[54rem] flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="日程日历状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ScheduleCalendar
        currentTime="11:20"
        defaultDate="2026-02-04"
        defaultView="week"
        today="2026-02-04"
        status={status}
        data={status === "success" ? DEMO_SCHEDULE_EVENTS : undefined}
        error="日历同步接口暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间范围暂无已安排日程" }}
      />
    </div>
  );
}
