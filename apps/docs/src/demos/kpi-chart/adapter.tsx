"use client";

import { KpiChart } from "@matt-ui/motion";
import { REMOTE_LATENCY_REPORT, toKpiChartData } from "./data";

export default function KpiChartAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[440px]">
      <KpiChart
        data={REMOTE_LATENCY_REPORT}
        adapter={toKpiChartData}
        lowerIsBetter
        format={(n) => `${Math.round(n)}ms`}
      />
    </div>
  );
}
