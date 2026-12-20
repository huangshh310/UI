"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { type DataStatus, RateLimitPlanner } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_PLAN_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RateLimitPlannerStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[780px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <RateLimitPlanner
        title="限流排期"
        status={status}
        data={status === "success" ? BASIC_PLAN_DATA : undefined}
        error="无法加载配额与任务计划，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前配额池尚未安排任何限流任务" }}
      />
    </div>
  );
}
