"use client";

import { PricingBlock, type BillingCycle } from "@matt-ui/motion";
import { useState } from "react";
import { PLAN_CATALOG_RESPONSE, toPricingTiers } from "./data";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: PLAN_CATALOG_RESPONSE.currency,
  maximumFractionDigits: 0,
});

export default function PricingBlockAdapterDemo() {
  const [cycle, setCycle] = useState<BillingCycle>("yearly");
  const [picked, setPicked] = useState("");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PricingBlock
        data={PLAN_CATALOG_RESPONSE}
        adapter={toPricingTiers}
        variant="spotlight"
        cycle={cycle}
        onCycleChange={setCycle}
        formatValue={(value) => usd.format(value)}
        discountBadge="Save 20%"
        labels={{
          monthly: "Monthly",
          yearly: "Yearly",
          recommended: "Most popular",
          period: "/mo",
          monthlyNote: "Billed monthly, cancel anytime",
          yearlyNote: "Billed annually",
        }}
        onSelectPlan={(id, nextCycle) => setPicked(`${id} · ${nextCycle}`)}
      />
      {picked && <span className="font-mono text-xs text-muted-foreground">{picked}</span>}
    </div>
  );
}
