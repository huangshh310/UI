"use client";

import { BreakdownChart } from "@matt-ui/motion";
import { SPRINT_BREAKDOWN_DATA } from "./data";

export default function BreakdownChartClassic() {
  return (
    <div className="mx-auto flex w-full max-w-[35rem] justify-center">
      <BreakdownChart
        data={SPRINT_BREAKDOWN_DATA}
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        surface="classic"
        title="迭代 24"
      />
    </div>
  );
}
