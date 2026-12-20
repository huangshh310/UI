"use client";

import { StatsOverviewBlock, type StatsOverviewItem } from "@matt-ui/motion";
import { useState } from "react";
import { STATS_DEMO_DATA, STATS_DEMO_PERIODS, type StatsDemoPeriodId } from "./data";

const isPeriodId = (id: string): id is StatsDemoPeriodId => id in STATS_DEMO_DATA;

export default function StatsOverviewBlockBasicDemo() {
  const [period, setPeriod] = useState<StatsDemoPeriodId>("30d");
  const [selected, setSelected] = useState<StatsOverviewItem | null>(null);

  return (
    <div className="flex w-full flex-col gap-2">
      <StatsOverviewBlock
        title="数据概览"
        description="按周期查看增长与订阅健康度"
        periods={STATS_DEMO_PERIODS}
        period={period}
        onPeriodChange={(next) => {
          if (isPeriodId(next)) setPeriod(next);
        }}
        data={STATS_DEMO_DATA[period]}
        onMetricSelect={setSelected}
        className="w-full"
      />
      {selected ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          当前已选指标：{selected.label}（{selected.prefix ?? ""}
          {selected.value}
          {selected.suffix ?? ""}）
        </p>
      ) : null}
    </div>
  );
}
