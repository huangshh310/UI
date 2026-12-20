"use client";

import { CompactBreakdown } from "@matt-ui/motion";
import { useState } from "react";
import { formatCurrency, REVENUE_BY_PERIOD, REVENUE_PERIODS } from "./data";

export default function CompactBreakdownClassicDemo() {
  const [period, setPeriod] = useState("7d");
  const current = REVENUE_BY_PERIOD[period] ?? REVENUE_BY_PERIOD["7d"]!;

  return (
    <div className="flex w-full justify-center py-2">
      <CompactBreakdown
        delta={current.delta}
        format={formatCurrency}
        items={current.items}
        onPeriodChange={setPeriod}
        period={period}
        periods={REVENUE_PERIODS}
        surface="classic"
        title="渠道收入分布"
        totalLabel="总收入"
      />
    </div>
  );
}
