"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentActivityLog, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STATIC_ACTIVITY_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentActivityLogStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[35rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentActivityLog
        title="活动日志"
        task="日期选择器 · 版本发布"
        status={status}
        data={status === "success" ? STATIC_ACTIVITY_DATA : undefined}
        error="日志订阅连接已断开，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前任务尚未产生执行记录" }}
      />
    </div>
  );
}
