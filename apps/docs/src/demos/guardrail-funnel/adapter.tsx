"use client";

import { GuardrailFunnel } from "@matt-ui/ui";
import { POLICY_API_RESPONSE, toGuardrailFunnelData } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function GuardrailFunnelAdapterDemo() {
  return (
    <GuardrailFunnel
      title="Safety funnel"
      agent={POLICY_API_RESPONSE.agentName}
      live
      data={POLICY_API_RESPONSE}
      adapter={toGuardrailFunnelData}
      formatValue={(value) => compact.format(value)}
      labels={{
        live: "Live",
        blocked: "blocked",
        changed: "rewritten",
        resolved: "Allowed",
        rangeGroup: "Time range",
      }}
    />
  );
}
