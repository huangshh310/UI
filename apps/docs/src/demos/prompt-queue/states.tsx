"use client";

import { PromptQueue, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_QUEUE } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PromptQueueStatesDemo() {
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
      <PromptQueue
        variant="glass"
        status={status}
        data={status === "success" ? INITIAL_QUEUE : undefined}
        error="待发队列同步失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "队列中还没有待发送的指令" }}
      />
    </div>
  );
}
