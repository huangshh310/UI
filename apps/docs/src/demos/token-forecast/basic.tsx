"use client";

import { TokenForecast } from "@matt-ui/motion";
import { useState } from "react";
import {
  FORECAST_EVENTS_12M,
  FORECAST_EVENTS_6M,
  FORECAST_PERIODS,
  FORECAST_POINTS_12M,
  FORECAST_POINTS_6M,
} from "./data";

export default function TokenForecastBasicDemo() {
  const [period, setPeriod] = useState("6m");
  const is12m = period === "12m";

  return (
    <div className="mx-auto w-full max-w-[580px]">
      <TokenForecast
        title="月度 Token 消耗预测"
        points={is12m ? FORECAST_POINTS_12M : FORECAST_POINTS_6M}
        events={is12m ? FORECAST_EVENTS_12M : FORECAST_EVENTS_6M}
        periods={FORECAST_PERIODS}
        period={period}
        onPeriodChange={setPeriod}
        unit="tokens"
        format={(n) => `${Math.round(n)}M`}
        surface="clean"
      />
    </div>
  );
}
