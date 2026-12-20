"use client";

import { AgentFleet, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_FLEET } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentFleetStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[640px] justify-items-center gap-4">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentFleet
        title="编队状态示例"
        status={status}
        data={status === "success" ? INITIAL_FLEET.slice(0, 2) : undefined}
        now={0}
        error="无法连接编排调度服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有运行中的智能体分组" }}
      />
    </div>
  );
}
