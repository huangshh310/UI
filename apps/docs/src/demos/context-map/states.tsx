"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ContextMap, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SNAPSHOT_MAP_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ContextMapStatesDemo() {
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
      <ContextMap
        title="上下文窗口分布"
        model="Opus 5.5"
        status={status}
        data={status === "success" ? SNAPSHOT_MAP_DATA : undefined}
        error="无法加载上下文占用图，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前上下文窗口为空" }}
      />
    </div>
  );
}
