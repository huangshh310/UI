"use client";

import { TokenFlow } from "@matt-ui/motion";
import { BILLING_FLOW_API_RESPONSE, toTokenFlowData } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function TokenFlowAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TokenFlow
        title="Token & billing flow"
        data={BILLING_FLOW_API_RESPONSE}
        adapter={toTokenFlowData}
        formatValue={(v, unit) => (unit === "cost" ? `USD ${v.toFixed(2)}` : compact.format(v))}
        labels={{
          unitGroup: "Display unit",
          unitTokens: "Tokens",
          unitCost: "Cost",
          columnSources: "Sources",
          columnModels: "Models",
          columnOutcomes: "Outcomes",
          deltaCompare: (pct) => `${pct}% vs prev`,
          nodeDetailTitle: (label) => `${label} details`,
          nodeShare: (share) => `${share}% share`,
          closeDetail: "Close node details",
          inboundHeading: "Inbound",
          outboundHeading: "Outbound",
        }}
      />
    </div>
  );
}
