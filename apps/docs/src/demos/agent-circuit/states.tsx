"use client";

import { AgentCircuit, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLEAN_REFUND_CIRCUIT } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentCircuitStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentCircuit
        status={status}
        data={status === "success" ? CLEAN_REFUND_CIRCUIT : undefined}
        at={Number.POSITIVE_INFINITY}
        error="运行轨迹服务暂不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "发起一次智能体运行后在此查看工具调用电路" }}
      />
    </div>
  );
}
