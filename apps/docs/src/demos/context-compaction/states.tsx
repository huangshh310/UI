"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ContextCompaction, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SNAPSHOT_COMPACTION_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ContextCompactionStatesDemo() {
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
      <ContextCompaction
        title="Fix the cart total"
        model="Atlas Sonnet"
        status={status}
        data={status === "success" ? SNAPSHOT_COMPACTION_DATA : undefined}
        error="上下文日志拉取失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        onCompact={() => {}}
        labels={{ empty: "当前会话暂无上下文记录" }}
      />
    </div>
  );
}
