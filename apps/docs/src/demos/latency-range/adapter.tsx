"use client";

import { LatencyRange } from "@matt-ui/ui";
import { LATENCY_API_RESPONSE, toLatencyItems } from "./data";

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`;

export default function LatencyRangeAdapterDemo() {
  return (
    <LatencyRange
      title={`${LATENCY_API_RESPONSE.service} latency`}
      data={LATENCY_API_RESPONSE}
      adapter={toLatencyItems}
      target={LATENCY_API_RESPONSE.sloMs}
      formatValue={seconds}
      labels={{
        current: "Now",
        overTarget: "Above SLO",
        stable: "Within SLO",
        runs: (runs) => `${runs.toLocaleString()} requests`,
        chart: (title, count, target) =>
          `${title}, ${count} buckets, p95 target ${target}. Use arrow keys to inspect.`,
        empty: "No traffic yet",
      }}
    />
  );
}
