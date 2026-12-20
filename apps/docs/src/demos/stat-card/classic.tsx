"use client";

import { StatCard, StatSparkline } from "@matt-ui/motion";
import { Activity, Gauge } from "lucide-react";
import { STAT_PRESETS } from "./data";

export default function StatCardClassicDemo() {
  const d = STAT_PRESETS["7d"];
  return (
    <div className="mx-auto grid w-full max-w-[680px] grid-cols-1 gap-3 sm:grid-cols-2">
      <StatCard
        surface="classic"
        label="API 请求数"
        data={{ value: d.requests, change: d.requestsDelta, changeLabel: "较上周" }}
        formatValue={(n) => Math.round(n).toLocaleString()}
        icon={<Activity className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.reqSeries}
            variant="area"
            color="var(--ui-trail)"
            ariaLabel="经典风格请求趋势"
          />
        }
      />
      <StatCard
        surface="classic"
        layout="inline"
        label="P95 首字延迟"
        data={{ value: d.latency, change: d.latencyDelta, series: d.latSeries }}
        formatValue={(n) => `${Math.round(n)} ms`}
        lowerIsBetter
        sparklineVariant="bar"
        sparklineColor="var(--ui-context-summary)"
        icon={<Gauge className="size-3.5" />}
      />
    </div>
  );
}
