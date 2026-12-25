"use client";

import { MeteringChart } from "@matt-ui/motion";
import { BILLING_METER_RESPONSE, toMeteringChartData } from "./data";

export default function MeteringChartAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <MeteringChart
        data={BILLING_METER_RESPONSE}
        adapter={toMeteringChartData}
        format={(n) => `${n.toLocaleString("en-US")} 次`}
        labels={{ other: "其余来源" }}
      />
    </div>
  );
}
