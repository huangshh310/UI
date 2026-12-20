"use client";

import { ModelUsage } from "@matt-ui/motion";
import { USAGE_COMPANIES, USAGE_KINDS, USAGE_PREVIOUS } from "./data";

export default function ModelUsageClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelUsage
        title="模型费用占比"
        since="本月账单周期"
        companies={USAGE_COMPANIES}
        previous={USAGE_PREVIOUS}
        kinds={USAGE_KINDS}
        defaultMetric="cost"
        surface="classic"
      />
    </div>
  );
}
