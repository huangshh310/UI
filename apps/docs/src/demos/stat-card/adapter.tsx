"use client";

import { StatCard } from "@matt-ui/motion";
import { Gauge } from "lucide-react";
import { LATENCY_API_RESPONSE, toStatCardData } from "./data";

export default function StatCardAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[360px]">
      <StatCard
        label="P95 TTFT Latency"
        icon={<Gauge className="size-3.5" />}
        data={LATENCY_API_RESPONSE}
        adapter={toStatCardData}
        lowerIsBetter
        formatValue={(n) => `${Math.round(n)} ms`}
        formatChange={(n) => `${Math.abs(n).toFixed(1)}%`}
        labels={{ sparkline: "P95 latency sparkline" }}
      />
    </div>
  );
}
