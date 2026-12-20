"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { FeedbackMemory, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PENDING_MEMORY, WRITER_AGENT } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function FeedbackMemoryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[680px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <FeedbackMemory
        aria-label="Feedback memory states"
        className="min-h-[240px]"
        agent={WRITER_AGENT}
        status={status}
        data={status === "success" ? PENDING_MEMORY : undefined}
        error="Memory service is temporarily unavailable."
        onRetry={() => setStatus("success")}
        labels={{ empty: "No feedback has been collected yet" }}
      />
    </div>
  );
}
