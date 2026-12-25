"use client";

import { MeteringChart } from "@matt-ui/motion";
import { CLASSIC_METERING_DATA, CLASSIC_PALETTE } from "./data";

export default function MeteringChartClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <MeteringChart
        data={CLASSIC_METERING_DATA}
        live={false}
        colors={CLASSIC_PALETTE}
        surface="classic"
      />
    </div>
  );
}
