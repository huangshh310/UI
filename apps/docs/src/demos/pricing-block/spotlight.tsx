"use client";

import { PricingBlock } from "@matt-ui/motion";
import { useState } from "react";
import { SAAS_TIERS } from "./data";

export default function PricingBlockSpotlightDemo() {
  const [picked, setPicked] = useState("");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PricingBlock
        data={SAAS_TIERS}
        variant="spotlight"
        defaultCycle="yearly"
        currency="$"
        discountBadge="年付立省 20%"
        onSelectPlan={(id, cycle) => setPicked(`已选择 ${id}（${cycle}）`)}
      />
      {picked && <span className="font-mono text-xs text-muted-foreground">{picked}</span>}
    </div>
  );
}
