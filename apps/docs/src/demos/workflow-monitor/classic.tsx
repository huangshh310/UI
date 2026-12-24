"use client";

import { WorkflowMonitor } from "@matt-ui/motion";
import { WORKFLOW_MONITOR_SAMPLE_DATA } from "./data";

export default function WorkflowMonitorClassicDemo() {
  return (
    <div className="mx-auto flex w-full justify-center py-1">
      <WorkflowMonitor
        surface="classic"
        data={WORKFLOW_MONITOR_SAMPLE_DATA}
        live
        loop
        defaultSelectedRunId="run-company"
      />
    </div>
  );
}
