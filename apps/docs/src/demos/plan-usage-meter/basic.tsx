"use client";

import { PlanUsageMeter } from "@matt-ui/motion";
import { useState } from "react";
import { USAGE_BY_PERIOD, USAGE_METER_PERIODS, type UsageMeterPeriodId } from "./data";

const isPeriodId = (id: string): id is UsageMeterPeriodId => id in USAGE_BY_PERIOD;

export default function PlanUsageMeterBasicDemo() {
  const [period, setPeriod] = useState<UsageMeterPeriodId>("current");
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[480px] gap-2">
      <PlanUsageMeter
        title="套餐额度用量"
        plan="Pro 团队版"
        unit="次调用"
        data={USAGE_BY_PERIOD[period]}
        periods={USAGE_METER_PERIODS}
        period={period}
        onPeriodChange={(id) => {
          if (isPeriodId(id)) setPeriod(id);
          setMessage("");
        }}
        onRefresh={() => setMessage("已重新请求用量接口")}
        onCategorySelect={(category) => setMessage(`查看「${category.label}」明细`)}
        onUpgrade={(state) =>
          setMessage(state === "ok" ? "打开套餐升级确认弹窗" : "打开补充资源包购买面板")
        }
        surface="clean"
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
