"use client";

import { AiAgentPlan, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TRAVEL_PLAN_STEPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiAgentPlanStatesDemo() {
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
      <AiAgentPlan
        title="智能体执行计划"
        subtitle="Matt Pro · Autonomous"
        status={status}
        data={status === "success" ? TRAVEL_PLAN_STEPS : undefined}
        error="无法拉取最新任务规划，请重试。"
        onRetry={() => setStatus("success")}
        onRefresh={() => setStatus("loading")}
        labels={{ empty: "当前尚未生成执行计划" }}
      />
    </div>
  );
}
