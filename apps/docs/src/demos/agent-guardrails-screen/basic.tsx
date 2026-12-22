"use client";

import { AgentGuardrailsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_GUARDRAILS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentGuardrailsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentGuardrailsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_GUARDRAILS_SAMPLE_DATA}
        onToggleRule={(ruleId, enabled) =>
          setLastEvent(`策略 ${ruleId} 已${enabled ? "启用" : "停用"}`)
        }
        onApproveEvent={(event, note) =>
          setLastEvent(`已放行批准拦截事件 ${event.id}${note ? `（备注：${note}）` : ""}`)
        }
        onBlockEvent={(event, note) =>
          setLastEvent(`已确认拦截事件 ${event.id}${note ? `（备注：${note}）` : ""}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
