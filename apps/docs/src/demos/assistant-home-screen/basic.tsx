"use client";

import { AssistantHomeScreen } from "@matt-ui/ui";
import { useState } from "react";
import { ASSISTANT_HOME_SAMPLE_DATA, ASSISTANT_HOME_SHELL_DATA } from "./data";

export default function AssistantHomeScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AssistantHomeScreen
        shell="inset"
        shellData={ASSISTANT_HOME_SHELL_DATA}
        data={ASSISTANT_HOME_SAMPLE_DATA}
        onToggleTool={(id, enabled) => setLastEvent(`工具 ${id} 已${enabled ? "开启" : "关闭"}`)}
        onModelChange={(id) => setLastEvent(`已切换模型：${id}`)}
        onToggleApp={(id, enabled) =>
          setLastEvent(`已连接应用 ${id}：${enabled ? "启用" : "停用"}`)
        }
        onSelectSuggestion={(item) => setLastEvent(`已回填推荐提示词：${item.title}`)}
        onSendPrompt={(payload) =>
          setLastEvent(
            `已发送提示词（模型 ${payload.modelId}，工具 ${payload.enabledToolIds.length} 项，应用 ${payload.enabledAppIds.length} 项）：${payload.prompt}`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
