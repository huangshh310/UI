"use client";

import { ToolAccessMap } from "@matt-ui/motion";
import { POLICY_MATRIX_RESPONSE, toToolAccessMapData } from "./data";

export default function ToolAccessMapAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <ToolAccessMap
        title="Agent tool access map"
        data={POLICY_MATRIX_RESPONSE}
        adapter={toToolAccessMapData}
        formatValue={(ms) => `${(ms / 1000).toFixed(2)}s`}
        labels={{
          summary: (allowed, total, calls) => `${allowed}/${total} tools · ${calls} calls`,
          selectAgent: "Select agent",
          statusRunning: "Running",
          statusDone: "Done",
          toolUnauthorized: "No access",
          toolUncalled: "Not called",
          toolDuration: (duration) => `Last ${duration}`,
          backToMap: "Back to map",
          drawerTitle: (name, count) => `${name} · ${count} calls`,
        }}
      />
    </div>
  );
}
