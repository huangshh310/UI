"use client";

import { InferenceTrace, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { WARM_CACHE_TRACE } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function InferenceTraceStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <InferenceTrace
        status={status}
        data={status === "success" ? WARM_CACHE_TRACE : undefined}
        span={4000}
        error="追踪服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "发起一次推理请求后在此查看轨迹" }}
      />
    </div>
  );
}
