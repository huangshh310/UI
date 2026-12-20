"use client";

import { CriticalPath, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_RUN } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CriticalPathStatesDemo() {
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
      <CriticalPath
        title="Ship v2.4"
        status={status}
        data={status === "success" ? RELEASE_RUN : undefined}
        error="Trace service is unavailable. Try again in a moment."
        onRetry={() => setStatus("success")}
        labels={{ empty: "This run has no spans yet" }}
      />
    </div>
  );
}
