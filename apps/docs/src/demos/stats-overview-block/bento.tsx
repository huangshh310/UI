"use client";

import { StatsOverviewBlock } from "@matt-ui/motion";
import { useState } from "react";
import { STATS_DEMO_DATA, STATS_DEMO_PERIODS, type StatsDemoPeriodId } from "./data";

const isPeriodId = (id: string): id is StatsDemoPeriodId => id in STATS_DEMO_DATA;

export default function StatsOverviewBlockBentoDemo() {
  const [period, setPeriod] = useState<StatsDemoPeriodId>("7d");

  return (
    <StatsOverviewBlock
      periods={STATS_DEMO_PERIODS}
      period={period}
      onPeriodChange={(next) => {
        if (isPeriodId(next)) setPeriod(next);
      }}
      data={STATS_DEMO_DATA[period]}
      variant="bento"
      columns={2}
      compact
      title="边缘分发实时遥测"
      description="一体化无缝发丝分割面板，适合嵌入控制台侧栏或概览顶部"
      className="w-full"
    />
  );
}
