"use client";

import { AgentInvestigationScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_INVESTIGATION_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentInvestigationScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentInvestigationScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_INVESTIGATION_SAMPLE_DATA}
        onSelectStep={(step) => setLastEvent(`已展开排查节点：${step.title}（${step.agentName}）`)}
        onApproveFix={(decision) =>
          setLastEvent(
            `已批准执行修复：${decision.title}${decision.note ? `（备注：${decision.note}）` : ""}`,
          )
        }
        onRejectFix={(decision) =>
          setLastEvent(
            `已拒绝修复并退回补充排查：${decision.title}${decision.note ? `（说明：${decision.note}）` : ""}`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
