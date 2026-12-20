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
        value={d.requests}
        format={(n) => Math.round(n).toLocaleString("zh-CN")}
        change={d.requestsDelta}
        changeLabel="较上周"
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
        value={d.latency}
        format={(n) => `${Math.round(n)} ms`}
        change={d.latencyDelta}
        lowerIsBetter
        icon={<Gauge className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.latSeries}
            variant="bar"
            color="var(--ui-context-summary)"
            ariaLabel="经典风格延迟趋势"
          />
        }
      />
    </div>
  );
}
