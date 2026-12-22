"use client";

import { AgentChatProgressScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_CHAT_PROGRESS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentChatProgressScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentChatProgressScreen
        data={AGENT_CHAT_PROGRESS_SAMPLE_DATA}
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        onSelectStep={(id) => setLastEvent(`定位执行步骤：${id}`)}
        onSelectArtifact={(id) => setLastEvent(`预览产物：${id}`)}
        onOpenArtifactLink={(id, href) => setLastEvent(`打开产物链接 ${id} → ${href}`)}
        onSelectContextSource={(id) => setLastEvent(`查看上下文来源：${id}`)}
        onSendMessage={(content) => setLastEvent(`发送指令：${content}`)}
        onStopRun={() => setLastEvent("已请求停止当前执行任务")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
