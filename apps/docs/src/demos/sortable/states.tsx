"use client";

import { SegmentedControl, Sortable } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_CHECKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SortableStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        size="sm"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <Sortable
        ariaLabel="发布检查顺序"
        status={status}
        data={status === "success" ? RELEASE_CHECKS : undefined}
        error="检查项加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有配置发布检查项" }}
      />
    </div>
  );
}
