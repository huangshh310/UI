"use client";

import { TokenForecast } from "@matt-ui/motion";
import { useState } from "react";
import { FORECAST_DATA_12M, FORECAST_DATA_6M, FORECAST_PERIODS } from "./data";

export default function TokenForecastBasicDemo() {
  const [period, setPeriod] = useState("6m");
  const is12m = period === "12m";

  return (
    <div className="mx-auto w-full max-w-[580px]">
      <TokenForecast
        title="月度 Token 消耗预测"
        data={is12m ? FORECAST_DATA_12M : FORECAST_DATA_6M}
        periods={FORECAST_PERIODS}
        period={period}
        onPeriodChange={setPeriod}
        unit="tokens"
        formatValue={(n) => `${Math.round(n)}M`}
        surface="clean"
      />
    </div>
  );
}
