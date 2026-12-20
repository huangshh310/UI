"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { GanttChart, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { GANTT_BASIC_GROUPS, GANTT_BASIC_TASKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function GanttChartStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full max-w-5xl flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <GanttChart
        heading="秋展器物筹备时间轴"
        today={new Date(2026, 4, 14)}
        status={status}
        data={
          status === "success"
            ? { groups: GANTT_BASIC_GROUPS, tasks: GANTT_BASIC_TASKS }
            : undefined
        }
        error="排期计划加载失败，请点击重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前项目尚未创建任何排期任务" }}
      />
    </div>
  );
}
