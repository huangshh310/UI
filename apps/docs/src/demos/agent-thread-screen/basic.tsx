"use client";

import { AgentThreadScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_THREAD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentThreadScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentThreadScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_THREAD_SAMPLE_DATA}
        onReconnect={() => setLastEvent("已重新连接至后台编排线程")}
        onResolveDecision={(decisionId, optionId) =>
          setLastEvent(`已确认决策 ${decisionId} → ${optionId}`)
        }
        onSendMessage={(message) => setLastEvent(`已发送追问：「${message}」`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
