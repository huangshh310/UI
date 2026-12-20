"use client";

import { AgentLanes, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildLaneSnapshot } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentLanesStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[760px] justify-items-center gap-4">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentLanes
        title="泳道状态示例"
        status={status}
        data={status === "success" ? buildLaneSnapshot(0, {}) : undefined}
        now={0}
        error="无法获取泳道执行记录，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间窗口内没有并行任务" }}
      />
    </div>
  );
}
