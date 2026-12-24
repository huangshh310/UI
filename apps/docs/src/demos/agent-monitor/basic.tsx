"use client";

import { AgentMonitor, type AgentMonitorData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { buildReleaseStageData } from "./data";

type DemoMode = "auto" | "paused" | "cancelled";

export default function AgentMonitorBasicDemo() {
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<DemoMode>("auto");

  useEffect(() => {
    if (mode !== "auto") return;
    if (stage === 2 || stage >= 4) return;
    const timer = window.setTimeout(() => {
      setStage((prev) => prev + 1);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [mode, stage]);

  const base = buildReleaseStageData(stage);
  const current: AgentMonitorData =
    mode === "paused"
      ? { ...base, state: "paused", live: false }
      : mode === "cancelled"
        ? { ...base, state: "cancelled", live: false }
        : base;

  const handleReset = () => {
    setStage(0);
    setMode("auto");
  };

  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-4 p-4">
      <AgentMonitor
        data={current}
        onPause={() => setMode("paused")}
        onResume={() => setMode("auto")}
        onCancel={() => setMode("cancelled")}
        onAllow={() => {
          setMode("auto");
          setStage(3);
        }}
        onDecline={() => setMode("cancelled")}
      />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={handleReset}>
          重置发版演练
        </Button>
        {stage < 2 && mode === "auto" ? (
          <Button size="sm" variant="ghost" onClick={() => setStage(2)}>
            直达命令审批
          </Button>
        ) : null}
      </div>
    </div>
  );
}
