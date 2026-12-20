"use client";

import { DecisionLoop, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SUPPORT_REVIEW, TRIAGE_DATA, TRIAGE_RULES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DecisionLoopStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DecisionLoop
        status={status}
        data={status === "success" ? TRIAGE_DATA : undefined}
        rules={TRIAGE_RULES}
        review={SUPPORT_REVIEW}
        autoPlay={false}
        error="The ticket queue is unavailable. Try again in a moment."
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
