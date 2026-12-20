"use client";

import { PlanUsageMeter } from "@matt-ui/motion";
import { QUOTA_API_RESPONSE, toPlanUsage } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function PlanUsageMeterAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <PlanUsageMeter
        title="API usage"
        plan={`${QUOTA_API_RESPONSE.subscription.tier} plan`}
        unit="requests"
        data={QUOTA_API_RESPONSE}
        adapter={toPlanUsage}
        palette={[
          "var(--ui-trail)",
          "color-mix(in srgb, var(--ui-success) 80%, var(--ui-card))",
          "color-mix(in srgb, var(--ui-warning) 85%, var(--ui-card))",
        ]}
        formatValue={(value) => compact.format(value)}
        labels={{
          remaining: (value, unit) => `${value} ${unit} left`,
          upgrade: "Upgrade plan",
          topUp: "Buy credits",
          resetIn: (days) => `Resets in ${days} days`,
          resetToday: "Resets today",
          resetDate: (date) => `Renews on ${date.toISOString().slice(0, 10)}`,
        }}
        onUpgrade={() => {}}
        size="sm"
      />
    </div>
  );
}
