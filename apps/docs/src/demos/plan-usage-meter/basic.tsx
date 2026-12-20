"use client";

import { PlanUsageMeter } from "@matt-ui/motion";
import { useState } from "react";
import { USAGE_METER_PERIODS, USAGE_METER_PRESETS, type UsageMeterPeriodId } from "./data";

export default function PlanUsageMeterBasicDemo() {
  const [period, setPeriod] = useState<UsageMeterPeriodId>("current");
  const [actionMsg, setActionMsg] = useState("");
  const preset = USAGE_METER_PRESETS[period];

  return (
    <div className="mx-auto grid w-full max-w-[480px] gap-2">
      <PlanUsageMeter
        title="套餐额度用量"
        plan="Pro 团队版"
        unit="次调用"
        periods={USAGE_METER_PERIODS}
        period={period}
        onPeriodChange={(id) => {
          if (id === "current" || id === "previous" || id === "7d") setPeriod(id);
          setActionMsg("");
        }}
        total={preset.total}
        used={preset.used}
        daily={preset.daily}
        limits={preset.limits}
        resetAt={preset.resetAt}
        onUpgrade={(state) =>
          setActionMsg(state === "ok" ? "已打开套餐升级确认弹窗" : "已打开补充资源包购买面板")
        }
        surface="clean"
      />
      {actionMsg && <p className="m-0 text-xs text-muted-foreground">{actionMsg}</p>}
    </div>
  );
}
