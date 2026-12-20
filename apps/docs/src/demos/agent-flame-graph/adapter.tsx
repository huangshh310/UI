"use client";

import { AgentFlameGraph, type FlameMetric } from "@matt-ui/motion";
import { useState } from "react";
import { TRACE, toFlameNode } from "./data";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function AgentFlameGraphAdapterDemo() {
  const [metric, setMetric] = useState<FlameMetric>("tokens");
  const [retried, setRetried] = useState<string[]>([]);

  return (
    <AgentFlameGraph
      className="max-w-[756px]"
      title={retried.length ? `Release bot · retried ${retried.join(", ")}` : "Release bot"}
      data={TRACE}
      adapter={toFlameNode}
      metric={metric}
      onMetricChange={setMetric}
      onRetryNode={(node) => setRetried((list) => [...list, node.name])}
      formatValue={(value, kind) =>
        kind === "cost"
          ? usd.format(value)
          : kind === "time"
            ? `${(value / 1000).toFixed(1)}s`
            : `${Math.round(value)}`
      }
      labels={{
        root: "Run",
        metrics: { time: "Time", tokens: "Tokens", cost: "Cost" },
        kinds: { agent: "Agent", llm: "LLM call", tool: "Tool call" },
        states: { running: "Running", done: "Done", failed: "Failed" },
        zoomHint: "Click a block to zoom",
        searchPlaceholder: "Search",
        retry: "Retry",
        retryShortcut: "or press",
      }}
    />
  );
}
