"use client";

import { TrendChart } from "@matt-ui/motion";
import { LATENCY_TELEMETRY_RESPONSE, toTrendChartData } from "./data";

export default function TrendChartAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px] rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--ui-border)]">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-card-foreground">P95 首字延迟走势</span>
        <span className="text-xs text-muted-foreground">zero=false · 含断点缺失值</span>
      </div>
      <TrendChart
        variant="line"
        data={LATENCY_TELEMETRY_RESPONSE}
        adapter={toTrendChartData}
        zero={false}
        format={(n) => `${Math.round(n)} ms`}
        axisFormat={(n) => `${Math.round(n)}ms`}
        height={168}
        labels={{ noValue: "采集缺失" }}
        label="P95 首字延迟走势"
      />
    </div>
  );
}
