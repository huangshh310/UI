"use client";

import {
  WorkflowMonitor,
  type MonitorControlMode,
  type WorkflowMonitorData,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { WORKFLOW_MONITOR_SAMPLE_DATA } from "./data";

interface SandboxSessionEnvelope {
  sessionId: string;
  monitor: WorkflowMonitorData;
}

const RAW_SESSION: SandboxSessionEnvelope = {
  sessionId: "sbx-94107",
  monitor: WORKFLOW_MONITOR_SAMPLE_DATA,
};

export default function WorkflowMonitorAdapterDemo() {
  const [control, setControl] = useState<MonitorControlMode>("working");

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={control === "working" ? "primary" : "outline"}
          onClick={() => setControl("working")}
        >
          智能体执行中
        </Button>
        <Button
          size="sm"
          variant={control === "you" ? "primary" : "outline"}
          onClick={() => setControl("you")}
        >
          人工接管态
        </Button>
        <Button
          size="sm"
          variant={control === "done" ? "primary" : "outline"}
          onClick={() => setControl("done")}
        >
          已完成态
        </Button>
      </div>
      <WorkflowMonitor
        data={RAW_SESSION}
        adapter={(raw) => raw.monitor}
        control={control}
        onControlChange={setControl}
      />
    </div>
  );
}
