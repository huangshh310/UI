"use client";

import { SegmentedControl, ToolCallCard } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SEARCH_CALL } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ToolCallCardStates() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[29rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ToolCallCard
        className="w-full"
        status={status}
        data={status === "success" ? SEARCH_CALL : undefined}
        defaultOpen
        error="调用记录读取失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "该步骤没有调用任何工具" }}
      />
    </div>
  );
}
