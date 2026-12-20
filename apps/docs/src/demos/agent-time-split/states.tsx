"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentTimeSplit, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_SLICES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentTimeSplitStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-[500px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentTimeSplit
        title="客服智能体本周耗时"
        status={status}
        data={status === "success" ? SAMPLE_SLICES : undefined}
        error="耗时统计接口超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本周还没有记录到运行耗时" }}
      />
    </div>
  );
}
