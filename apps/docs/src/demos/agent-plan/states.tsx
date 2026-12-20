"use client";

import { AgentPlan, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_PLAN_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentPlanStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[520px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentPlan
        title="计划状态示例"
        status={status}
        data={status === "success" ? INITIAL_PLAN_DATA : undefined}
        error="规划模型响应超时，请点击重试重新生成步骤。"
        onRetry={() => setStatus("success")}
        onRun={() => {}}
        labels={{ empty: "当前尚未生成可执行步骤" }}
      />
    </div>
  );
}
