"use client";

import { CostWaterfall } from "@matt-ui/ui";
import { toCostWaterfallData, TRACE_API_RESPONSE } from "./data";

export default function CostWaterfallAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[756px]">
      <CostWaterfall
        title="Trace Cost"
        data={TRACE_API_RESPONSE}
        adapter={toCostWaterfallData}
        formatValue={(usd) => `¥${(usd * 7.2).toFixed(2)}`}
        labels={{
          modeCost: "账单",
          modeTokens: "用量",
          totalCost: "折合人民币",
          mostExpensive: "峰值步骤",
          runDone: "审计通过",
        }}
      />
    </div>
  );
}
