"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { LatencyRange, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SUPPORT_LATENCY, SUPPORT_TARGET } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function LatencyRangeStatesDemo() {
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
      <LatencyRange
        title="客服智能体延迟"
        status={status}
        data={status === "success" ? SUPPORT_LATENCY : undefined}
        target={SUPPORT_TARGET}
        error="指标服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onAction={() => setStatus("loading")}
        labels={{ action: "刷新", empty: "最近 24 小时没有运行记录" }}
      />
    </div>
  );
}
