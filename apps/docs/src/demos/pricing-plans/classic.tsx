"use client";

import { PricingPlans } from "@matt-ui/motion";
import { PRICING_PLANS_SAMPLE_DATA } from "./data";

export default function PricingPlansClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[880px]">
      <PricingPlans variant="classic" data={PRICING_PLANS_SAMPLE_DATA} defaultBilling="monthly" />
    </div>
  );
}
