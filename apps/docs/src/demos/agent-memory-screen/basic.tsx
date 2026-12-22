"use client";

import { AgentMemoryScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_MEMORY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentMemoryScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentMemoryScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_MEMORY_SAMPLE_DATA}
        onApproveMemory={(memory) => setLastEvent(`已确认保留新记忆：${memory.content}`)}
        onDismissMemory={(memory) => setLastEvent(`已丢弃待确认记忆：${memory.id}`)}
        onAddMemory={(draft) => setLastEvent(`已新增记忆（${draft.scope}）：${draft.content}`)}
        onDeleteMemory={(memory) => setLastEvent(`已删除记忆：${memory.id}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
