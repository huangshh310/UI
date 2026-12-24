"use client";

import { MetricsDashboard } from "@matt-ui/motion";
import { METRICS_DASHBOARD_SAMPLE_DATA } from "./data";

export default function MetricsDashboardClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[880px]">
      <MetricsDashboard
        variant="classic"
        data={METRICS_DASHBOARD_SAMPLE_DATA}
        defaultChartKind="bar"
        defaultCompare
      />
    </div>
  );
}
