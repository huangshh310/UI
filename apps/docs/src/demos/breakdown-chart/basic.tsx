"use client";

import { BreakdownChart } from "@matt-ui/motion";
import { SPRINT_DIMENSIONS, SPRINT_MEASURES, SPRINT_RECORDS } from "./data";

export function BreakdownChartBasic() {
  return (
    <div className="mx-auto flex w-full max-w-[35rem] justify-center">
      <BreakdownChart
        defaultMeasure="count"
        defaultSegment="priority"
        defaultSlice="status"
        dimensions={SPRINT_DIMENSIONS}
        measures={SPRINT_MEASURES}
        records={SPRINT_RECORDS}
        title="迭代 24"
      />
    </div>
  );
}
