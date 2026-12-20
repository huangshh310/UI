"use client";

import { StatsOverviewBlock } from "@matt-ui/motion";
import { useState } from "react";
import { STATS_DEMO_DATA, STATS_DEMO_PERIODS, type StatsDemoPeriodId } from "./data";

const isPeriodId = (id: string): id is StatsDemoPeriodId => id in STATS_DEMO_DATA;

export default function StatsOverviewBlockQuarterDemo() {
  const [period, setPeriod] = useState<StatsDemoPeriodId>("quarter");

  return (
    <StatsOverviewBlock
      periods={STATS_DEMO_PERIODS}
      period={period}
      onPeriodChange={(next) => {
        if (isPeriodId(next)) setPeriod(next);
      }}
      data={STATS_DEMO_DATA[period]}
      variant="minimal"
      title="季度经营总览"
      description="轻底色极简指标带，聚焦季度目标达成与环比增量"
      className="w-full"
    />
  );
}
