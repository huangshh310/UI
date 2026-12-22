"use client";

import { AgentsDirectoryScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENTS_DIRECTORY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentsDirectoryScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentsDirectoryScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENTS_DIRECTORY_SAMPLE_DATA}
        onSelectAgent={(agentId) =>
          setLastEvent(agentId ? `已打开智能体 ${agentId} 详情抽屉` : "已关闭详情抽屉")
        }
        onCreateAgent={(payload) =>
          setLastEvent(`已创建智能体「${payload.name}」（模型：${payload.model}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
