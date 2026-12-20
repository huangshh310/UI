"use client";

/**
 * 示例：EventCalendar 的数据状态——加载、空、错误与成功；工具栏在各状态下保持可用。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { EventCalendar, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STUDIO_EVENTS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function EventCalendarStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-5xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <EventCalendar
        aria-label="排期状态示例日历"
        className="w-full"
        status={status}
        data={status === "success" ? STUDIO_EVENTS : undefined}
        today={new Date(2026, 4, 12)}
        error="排期服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本工作室还没有任何排期" }}
      />
    </div>
  );
}
