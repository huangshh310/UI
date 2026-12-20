"use client";

import { SegmentedControl, StatsOverviewBlock } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STATS_DEMO_DATA, STATS_DEMO_PERIODS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function StatsOverviewBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <StatsOverviewBlock
        title="核心指标概览"
        description="各数据状态下标题栏与周期切换器保持可见"
        periods={STATS_DEMO_PERIODS}
        defaultPeriod="30d"
        status={status}
        data={status === "success" ? STATS_DEMO_DATA["30d"] : undefined}
        error="指标聚合服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前筛选条件下没有指标记录" }}
      />
    </div>
  );
}
