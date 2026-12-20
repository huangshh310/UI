"use client";

import { ModelUsage } from "@matt-ui/motion";
import { BILLING_SUMMARY_RESPONSE, toModelUsageData } from "./data";

export default function ModelUsageAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelUsage
        title="LLM Spend"
        data={BILLING_SUMMARY_RESPONSE}
        adapter={toModelUsageData}
        defaultMetric="cost"
        formatValue={(value, metric) =>
          metric === "cost" ? `¥${Math.round(value * 7.2)}` : `${(value / 1_000_000).toFixed(1)}M`
        }
        labels={{
          metricTokens: "Tokens",
          metricCost: "Cost",
          metricRequests: "Calls",
          total: "Total",
          taskDistribution: "Task breakdown",
        }}
      />
    </div>
  );
}
