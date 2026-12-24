"use client";

import { RunInspector, type RunInspectorData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { RUN_INSPECTOR_SAMPLE_DATA } from "./data";

interface TraceApiEnvelope {
  traceId: string;
  snapshot: RunInspectorData;
}

const RAW_TRACE: TraceApiEnvelope = {
  traceId: "tr-20261224-09",
  snapshot: RUN_INSPECTOR_SAMPLE_DATA,
};

export default function RunInspectorAdapterDemo() {
  const [callId, setCallId] = useState<string | null>("cd-4");

  return (
    <div className="mx-auto flex w-full max-w-[940px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={callId === "cd-4" ? "primary" : "outline"}
          onClick={() => setCallId("cd-4")}
        >
          定位失败调用
        </Button>
        <Button
          size="sm"
          variant={callId === "orch-plan" ? "primary" : "outline"}
          onClick={() => setCallId("orch-plan")}
        >
          定位编排规划
        </Button>
        <Button size="sm" variant="outline" onClick={() => setCallId(null)}>
          收起详情
        </Button>
      </div>
      <RunInspector
        data={RAW_TRACE}
        adapter={(raw) => raw.snapshot}
        call={callId}
        onCallChange={setCallId}
      />
    </div>
  );
}
