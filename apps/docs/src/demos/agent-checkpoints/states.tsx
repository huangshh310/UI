"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentCheckpoints, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TRAFFIC_CHECKPOINTS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentCheckpointsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[480px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentCheckpoints
        title="运行记录"
        task="流量分析"
        status={status}
        data={status === "success" ? TRAFFIC_CHECKPOINTS : undefined}
        formatValue={(amount) => `¥${amount.toFixed(2)}`}
        error="检查点存储暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前任务尚未生成检查点" }}
      />
    </div>
  );
}
