"use client";

import { AgentRunScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentRunScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentRunScreen
        data={AGENT_RUN_SAMPLE_DATA}
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        onPause={() => setLastEvent("已暂停当前智能体运行")}
        onResume={() => setLastEvent("已恢复运行")}
        onCancel={() => setLastEvent("已终止本次运行")}
        onRerun={() => setLastEvent("已重新触发运行")}
        onToggleToolCall={(id, expanded) =>
          setLastEvent(`${expanded ? "展开" : "收起"}工具调用：${id}`)
        }
        onApprove={(id, comment) =>
          setLastEvent(`已批准 ${id}${comment ? `（意见：${comment}）` : ""}`)
        }
        onReject={(id, comment) =>
          setLastEvent(`已拒绝 ${id}${comment ? `（原因：${comment}）` : ""}`)
        }
        onCopyDraft={(content) => setLastEvent(`已复制草稿（${content.length} 字符）`)}
        onAcceptDraft={(content) => setLastEvent(`已采纳交付草稿（${content.length} 字符）`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
