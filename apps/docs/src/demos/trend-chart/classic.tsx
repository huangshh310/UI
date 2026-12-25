"use client";

import { TrendChart } from "@matt-ui/motion";
import { CLASSIC_BAR_DATA } from "./data";

export default function TrendChartClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px] rounded-2xl bg-secondary p-2 shadow-[0_0_0_1px_var(--ui-border)]">
      <div className="flex items-baseline justify-between gap-2 px-2.5 pt-1 pb-2">
        <span className="text-sm font-semibold text-foreground">每日推理请求吞吐对比</span>
        <span className="text-xs text-muted-foreground tabular-nums">本周 vs 上周（千次）</span>
      </div>
      <div className="rounded-xl bg-card p-4 shadow-[0_0_0_1px_var(--ui-border)]">
        <TrendChart
          variant="bar"
          surface="classic"
          data={CLASSIC_BAR_DATA}
          format={(n) => `${n}k 次`}
          axisFormat={(n) => `${n}k`}
          height={172}
          label="每日推理请求吞吐对比"
        />
      </div>
    </div>
  );
}
