"use client";

import { ModelUsage } from "@matt-ui/motion";
import { MODEL_USAGE_BILLING_DATA, USAGE_KINDS } from "./data";

export default function ModelUsageClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelUsage
        title="模型费用占比"
        data={MODEL_USAGE_BILLING_DATA}
        kinds={USAGE_KINDS}
        defaultMetric="cost"
        surface="classic"
      />
    </div>
  );
}
