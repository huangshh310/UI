"use client";

import { MetricsDashboard } from "@matt-ui/motion";
import { METRICS_DASHBOARD_SAMPLE_DATA } from "./data";

export default function MetricsDashboardBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[880px]">
      <MetricsDashboard data={METRICS_DASHBOARD_SAMPLE_DATA} />
    </div>
  );
}
