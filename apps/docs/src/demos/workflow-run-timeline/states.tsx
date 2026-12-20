"use client";

import { SegmentedControl, WorkflowRunTimeline } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TIMELINE_BASIC_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function WorkflowRunTimelineStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[44rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <WorkflowRunTimeline
        title="自动化工作流时间轴"
        status={status}
        data={status === "success" ? TIMELINE_BASIC_DATA : undefined}
        error="工作流调度中心暂不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间窗口内没有工作流运行记录" }}
      />
    </div>
  );
}
