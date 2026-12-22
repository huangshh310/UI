"use client";

import { AgentChatRailScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_CHAT_RAIL_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentChatRailScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentChatRailScreen
        data={AGENT_CHAT_RAIL_SAMPLE_DATA}
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        onRailChange={(id) => setLastEvent(`切换导轨：${id}`)}
        onProjectChange={(id) => setLastEvent(`切换项目：${id}`)}
        onSelectSession={(id) => setLastEvent(`切换会话：${id}`)}
        onNewSession={(projectId) => setLastEvent(`在项目 ${projectId} 下新建会话`)}
        onTogglePinSession={(id, pinned) =>
          setLastEvent(`${pinned ? "置顶" : "取消置顶"}会话：${id}`)
        }
        onSelectSource={(id) => setLastEvent(`查看来源摘录：${id}`)}
        onOpenSourceLink={(id, href) => setLastEvent(`外链跳转 ${id} → ${href}`)}
        onSendMessage={(payload) =>
          setLastEvent(`发送消息（联网=${payload.webSearch ? "开" : "关"}）：${payload.content}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
