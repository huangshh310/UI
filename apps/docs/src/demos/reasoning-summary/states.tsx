"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ReasoningSummary, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_SUMMARY_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ReasoningSummaryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[460px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ReasoningSummary
        className="w-full"
        status={status}
        data={status === "success" ? BASIC_SUMMARY_DATA : undefined}
        error="无法获取本次推理追踪数据，请稍后重试。"
        onRetry={() => setStatus("success")}
        agent={{ id: "reasoning-core" }}
      />
    </div>
  );
}
