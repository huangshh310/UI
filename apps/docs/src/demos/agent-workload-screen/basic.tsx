"use client";

import { AgentWorkloadScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_WORKLOAD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentWorkloadScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentWorkloadScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_WORKLOAD_SAMPLE_DATA}
        onSelectSlot={(selection) =>
          setLastEvent(
            `查看时段明细：${selection.agentName} · ${selection.hour}（占用 ${selection.slot.utilizationPercent}% · ${selection.slot.runsCount} 次运行）`,
          )
        }
        onAdjustLimit={(adj) =>
          setLastEvent(
            `调整配额：${adj.agentName} · 动作=${adj.action}（上限 ${adj.previousLimit} -> ${adj.nextLimit}，暂停=${adj.paused ? "是" : "否"}）`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
