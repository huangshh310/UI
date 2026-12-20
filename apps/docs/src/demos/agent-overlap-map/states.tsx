"use client";

import { AgentOverlapMap, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { OVERLAP_MAP_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentOverlapMapStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[920px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentOverlapMap
        title="冲突图谱状态示例"
        status={status}
        data={status === "success" ? OVERLAP_MAP_DATA : undefined}
        error="冲突扫描服务暂不可用，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "尚未检测到任何工作区成员或冲突" }}
      />
    </div>
  );
}
