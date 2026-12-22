"use client";

import { AiChatAgentsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENTS_SCREEN_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AiChatAgentsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AiChatAgentsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENTS_SCREEN_SAMPLE_DATA}
        onSelectNode={(agent, node) =>
          setLastEvent(`聚焦节点：${agent.name} · ${node.label} (${node.status})`)
        }
        onSelectBlocker={(blocker) =>
          setLastEvent(`已定位阻塞提问：${blocker.agentName} · ${blocker.nodeLabel}`)
        }
        onResolveBlocker={(payload) =>
          setLastEvent(`已解锁节点 ${payload.nodeId}：回复“${payload.reply}”`)
        }
        onStatusFilterChange={(filter) => setLastEvent(`切换看板状态筛选：${filter}`)}
        onSendMessage={(msg) => setLastEvent(`发送协调指令：${msg}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
