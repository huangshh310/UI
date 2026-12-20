"use client";

import { CompactBreakdown, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { formatCurrency, REVENUE_BY_PERIOD, REVENUE_PERIODS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CompactBreakdownStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[360px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CompactBreakdown
        title="渠道收入分布"
        periods={REVENUE_PERIODS}
        defaultPeriod="30d"
        status={status}
        data={status === "success" ? REVENUE_BY_PERIOD["30d"]?.items : undefined}
        formatValue={formatCurrency}
        error="收入报表服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ total: "总收入", empty: "本周期还没有收入记录" }}
      />
    </div>
  );
}
