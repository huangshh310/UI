"use client";

import { AgentInboxScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_INBOX_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentInboxScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentInboxScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_INBOX_SAMPLE_DATA}
        onSubmitDecision={(submission) =>
          setLastEvent(
            `已提交裁决 ${submission.itemId} → ${submission.selectionLabel}${submission.note ? `（备注：${submission.note}）` : ""}`,
          )
        }
        onSkipItem={(item) => setLastEvent(`已暂缓跳过：${item.title}`)}
        onResetQueue={() => setLastEvent("已重置队列以重新审阅")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
