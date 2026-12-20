"use client";

import { TokenForecast } from "@matt-ui/motion";
import { FORECAST_DATA_6M } from "./data";

export default function TokenForecastClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <TokenForecast
        title="季度算力预算预测"
        data={FORECAST_DATA_6M}
        unit="tokens"
        formatValue={(n) => `${Math.round(n)}M`}
        surface="classic"
      />
    </div>
  );
}
