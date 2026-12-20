"use client";

import { CompactBreakdown } from "@matt-ui/motion";
import { useState } from "react";
import { formatCurrency, REVENUE_BY_PERIOD, REVENUE_PERIODS } from "./data";

export default function CompactBreakdownBasicDemo() {
  const [period, setPeriod] = useState("90d");
  const current = REVENUE_BY_PERIOD[period] ?? REVENUE_BY_PERIOD["90d"]!;

  return (
    <div className="flex w-full justify-center py-2">
      <CompactBreakdown
        delta={current.delta}
        data={current.items}
        formatValue={formatCurrency}
        onPeriodChange={setPeriod}
        period={period}
        periods={REVENUE_PERIODS}
        surface="clean"
        title="渠道收入分布"
        labels={{ total: "总收入" }}
      />
    </div>
  );
}
