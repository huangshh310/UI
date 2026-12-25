"use client";

import { KpiChart, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CHANNEL_REVENUE_DATA, formatRmb } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function KpiChartStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[440px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <KpiChart
        title="渠道营收"
        status={status}
        data={status === "success" ? CHANNEL_REVENUE_DATA : undefined}
        format={formatRmb}
        error="营收汇总接口响应超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间范围暂无渠道营收记录" }}
      />
    </div>
  );
}
