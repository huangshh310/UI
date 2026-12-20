"use client";

import { StatsOverviewBlock } from "@matt-ui/motion";
import { ANALYTICS_API_RESPONSE, toStatsOverviewData } from "./data";

const compactFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function StatsOverviewBlockAdapterDemo() {
  return (
    <StatsOverviewBlock
      title="Revenue & growth"
      description="Mapped from a custom backend response via adapter"
      columns={2}
      data={ANALYTICS_API_RESPONSE}
      adapter={toStatsOverviewData}
      formatValue={(value, item) =>
        item.id === "arr" ? `$${compactFormat.format(value)}` : compactFormat.format(value)
      }
      labels={{ defaultCompare: "vs previous period" }}
      className="w-full"
    />
  );
}
