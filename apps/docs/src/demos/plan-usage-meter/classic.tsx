"use client";

import { PlanUsageMeter } from "@matt-ui/motion";
import { USAGE_BY_PERIOD } from "./data";

export default function PlanUsageMeterClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <PlanUsageMeter
        title="额度预警状态"
        plan="Pro 团队版 · 上月结算"
        unit="次调用"
        data={USAGE_BY_PERIOD.previous}
        onUpgrade={() => {}}
        surface="classic"
        size="lg"
      />
    </div>
  );
}
