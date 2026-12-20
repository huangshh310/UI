"use client";

import { AgentFlameGraph, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { run } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentFlameGraphStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[756px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentFlameGraph
        className="w-full"
        title="发布 v2.4"
        status={status}
        data={status === "success" ? run : undefined}
        error="调用追踪服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "这次运行还没有调用记录" }}
      />
    </div>
  );
}
