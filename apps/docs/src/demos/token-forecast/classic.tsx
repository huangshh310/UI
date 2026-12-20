"use client";

import { TokenForecast } from "@matt-ui/motion";
import { FORECAST_EVENTS_6M, FORECAST_POINTS_6M } from "./data";

export default function TokenForecastClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <TokenForecast
        title="季度算力预算预测"
        points={FORECAST_POINTS_6M}
        events={FORECAST_EVENTS_6M}
        unit="tokens"
        format={(n) => `${Math.round(n)}M`}
        surface="classic"
      />
    </div>
  );
}
