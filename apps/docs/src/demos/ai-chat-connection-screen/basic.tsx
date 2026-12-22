"use client";

import { AiChatConnectionScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, CONNECTION_SCREEN_SAMPLE_DATA } from "./data";

export default function AiChatConnectionScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AiChatConnectionScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={CONNECTION_SCREEN_SAMPLE_DATA}
        onSelectCheck={(id) => setLastEvent(`已聚焦检查项：${id}`)}
        onApplyRepair={(id) => setLastEvent(`已应用自动修复：${id}`)}
        onRetestCheck={(id) => setLastEvent(`已执行单步重测：${id}`)}
        onRetestAll={() => setLastEvent("已执行全量连接重测")}
        onSaveConnection={() => setLastEvent("连接配置已通过门禁并保存")}
        onSendMessage={(content) => setLastEvent(`已发送诊断追问：${content}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
