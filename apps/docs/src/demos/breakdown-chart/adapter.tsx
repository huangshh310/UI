"use client";

import { BreakdownChart } from "@matt-ui/motion";
import { INCIDENT_API_RESPONSE, toBreakdownData } from "./data";

export default function BreakdownChartAdapterDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[35rem] justify-center">
      <BreakdownChart
        title={INCIDENT_API_RESPONSE.quarter}
        data={INCIDENT_API_RESPONSE}
        adapter={toBreakdownData}
        palette={["var(--ui-destructive)", "var(--ui-warning)", "var(--ui-trail)"]}
        formatValue={(v) => `${v}`}
        labels={{
          measure: "Measure",
          slice: "Group by",
          segment: "Stack by",
          none: "None",
          showAll: "Show all",
          noSegmentHint: "Select a stack dimension to split bars",
          pickerOptions: (label) => `${label} options`,
          pickerAria: (label, current) => `${label}: ${current}`,
          barAria: (label, value, unit) =>
            unit ? `${label}: ${value} ${unit}` : `${label}: ${value}`,
          tooltipTotal: (value, unit) => (unit ? `Total ${value} ${unit}` : `Total ${value}`),
          tableAria: (sliceLabel) => `${sliceLabel} breakdown table`,
          legendAria: (segmentLabel) => `${segmentLabel} — click to toggle`,
        }}
      />
    </div>
  );
}
