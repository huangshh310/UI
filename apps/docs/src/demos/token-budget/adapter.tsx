"use client";

import { TokenBudget } from "@matt-ui/motion";
import { BUDGET_METRICS_API_RESPONSE, toTokenBudgetData } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function TokenBudgetAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[31.25rem]">
      <TokenBudget
        title="Per-run token budget"
        data={BUDGET_METRICS_API_RESPONSE}
        adapter={toTokenBudgetData}
        formatValue={(v) => compact.format(v)}
        labels={{
          avgUnit: "avg / run",
          limitTag: "Limit",
          overCount: (c) => `${c} over limit`,
          withinBudget: "All within budget",
          overBy: (diff) => ` (+${diff} over)`,
          unknownModel: "Unknown model",
        }}
      />
    </div>
  );
}
