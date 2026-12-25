"use client";

import { KpiChart } from "@matt-ui/motion";
import { CHANNEL_REVENUE_DATA, formatRmb } from "./data";

export default function KpiChartBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[440px]">
      <KpiChart data={CHANNEL_REVENUE_DATA} format={formatRmb} />
    </div>
  );
}
