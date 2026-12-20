"use client";

import { PlanUsageMeter, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { USAGE_BY_PERIOD } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PlanUsageMeterStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[480px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <PlanUsageMeter
        title="套餐额度用量"
        plan="Pro 团队版"
        unit="次调用"
        status={status}
        data={status === "success" ? USAGE_BY_PERIOD.current : undefined}
        error="用量服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onRefresh={() => setStatus("loading")}
        labels={{ empty: "当前周期还没有用量记录" }}
      />
    </div>
  );
}
