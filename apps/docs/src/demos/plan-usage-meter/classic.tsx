"use client";

import { PlanUsageMeter } from "@matt-ui/motion";
import { USAGE_METER_PRESETS } from "./data";

export default function PlanUsageMeterClassicDemo() {
  const preset = USAGE_METER_PRESETS.previous;
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <PlanUsageMeter
        title="额度预警状态"
        plan="Pro 团队版 · 上月结算"
        unit="次调用"
        total={preset.total}
        used={preset.used}
        limits={preset.limits}
        onUpgrade={() => {}}
        surface="classic"
      />
    </div>
  );
}
