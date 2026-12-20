"use client";

import { TokenForecast } from "@matt-ui/motion";
import { BILLING_FORECAST_RESPONSE, toTokenForecastData } from "./data";

export default function TokenForecastAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <TokenForecast
        title="Token usage forecast"
        data={BILLING_FORECAST_RESPONSE}
        adapter={toTokenForecastData}
        unit="tokens"
        formatValue={(n) => `${Math.round(n)}M`}
        labels={{
          used: "This week",
          forecast: "Year-end forecast",
          likely: "Likely range",
          possible: "Possible range",
          sinceEvent: (ev) => `Since ${ev}`,
        }}
      />
    </div>
  );
}
