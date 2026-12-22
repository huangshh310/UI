"use client";

import { AgentToolCallsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_TOOL_CALLS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentToolCallsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentToolCallsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_TOOL_CALLS_SAMPLE_DATA}
        onToggleTool={(toolId, enabled) =>
          setLastEvent(`工具 ${toolId} 已${enabled ? "恢复连接" : "暂停调用"}`)
        }
        onResolveFailure={(toolId) => setLastEvent(`已触发工具 ${toolId} 一键排查并恢复连接`)}
        onSelectCall={(call) =>
          setLastEvent(`查看调用详情：${call.toolName} · ${call.method}（${call.durationMs} ms）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
