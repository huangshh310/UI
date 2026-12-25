"use client";

import { KpiChart } from "@matt-ui/motion";
import { CHANNEL_REVENUE_DATA, formatRmb } from "./data";

export default function KpiChartClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[440px]">
      <KpiChart data={CHANNEL_REVENUE_DATA} format={formatRmb} surface="classic" defaultIndex={3} />
    </div>
  );
}
