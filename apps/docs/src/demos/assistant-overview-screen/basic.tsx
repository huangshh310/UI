"use client";

import { AssistantOverviewScreen } from "@matt-ui/ui";
import { useState } from "react";
import { ASSISTANT_OVERVIEW_SAMPLE_DATA, ASSISTANT_OVERVIEW_SHELL_DATA } from "./data";

export default function AssistantOverviewScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AssistantOverviewScreen
        shell="inset"
        shellData={ASSISTANT_OVERVIEW_SHELL_DATA}
        data={ASSISTANT_OVERVIEW_SAMPLE_DATA}
        onQuickPrompt={(prompt, modeId) =>
          setLastEvent(`快速提问（模式 ${modeId ?? "默认"}）：${prompt}`)
        }
        onSelectDay={(day) => setLastEvent(`查看日期活跃：${day.date}（${day.count} 次交互）`)}
        onOpenChat={(chat) => setLastEvent(`打开对话：${chat.title}`)}
        onOpenFile={(file) => setLastEvent(`打开生成文件：${file.name}`)}
        onManageQuota={() => setLastEvent("打开配额与账单管理面板")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
