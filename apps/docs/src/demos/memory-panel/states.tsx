"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { MemoryPanel, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_MEMORIES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function MemoryPanelStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[400px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <MemoryPanel
        title="记忆"
        status={status}
        data={status === "success" ? BASIC_MEMORIES : undefined}
        error="记忆库同步失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        maxHeight={260}
      />
    </div>
  );
}
