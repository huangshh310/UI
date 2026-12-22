"use client";

import { AgentOrchestrationScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_ORCHESTRATION_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentOrchestrationScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentOrchestrationScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_ORCHESTRATION_SAMPLE_DATA}
        onToggleRun={(paused) =>
          setLastEvent(paused ? "已暂停当前编排任务" : "已恢复多智能体编排运行")
        }
        onSelectAgent={(agentId) => setLastEvent(`已聚焦智能体节点：${agentId}`)}
        onSelectTrace={(trace) =>
          setLastEvent(`已查看调用轨迹：${trace.action}（${trace.durationMs} ms）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
