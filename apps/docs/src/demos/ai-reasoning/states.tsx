"use client";

import { AiReasoning, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { KYOTO_TRIP_STEPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiReasoningStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiReasoning
        status={status}
        phase={status === "loading" ? "thinking" : "completed"}
        data={status === "success" ? KYOTO_TRIP_STEPS : undefined}
        error="推理轨迹加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次回答未使用深度推理" }}
        defaultExpanded
      />
    </div>
  );
}
