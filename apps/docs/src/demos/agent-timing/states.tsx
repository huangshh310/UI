"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentTiming, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { NIGHTLY_INDEX_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentTimingStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-[720px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentTiming
        title="夜间索引重建"
        status={status}
        data={status === "success" ? NIGHTLY_INDEX_DATA : undefined}
        error="轨迹存储服务不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次任务尚未产生执行记录" }}
      />
    </div>
  );
}
