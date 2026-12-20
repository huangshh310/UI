"use client";

/**
 * 示例：DecisionCard 的数据状态。status 驱动加载骨架、空态与带重试的错误态。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { DecisionCard, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PENDING_DECISIONS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DecisionCardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[560px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DecisionCard
        status={status}
        data={status === "success" ? PENDING_DECISIONS : []}
        error="Couldn't reach the agent queue. Check your connection and try again."
        onRetry={() => setStatus("success")}
        onDecide={() => {}}
        labels={{ empty: "Nothing needs you right now" }}
      />
    </div>
  );
}
