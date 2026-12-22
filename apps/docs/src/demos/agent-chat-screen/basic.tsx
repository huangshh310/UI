"use client";

import { AgentChatScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_CHAT_SAMPLE_DATA, AGENT_CHAT_SHELL_DATA } from "./data";

export default function AgentChatScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentChatScreen
        shell="inset"
        shellData={AGENT_CHAT_SHELL_DATA}
        data={AGENT_CHAT_SAMPLE_DATA}
        onSendMessage={(content) => setLastEvent(`已向编排智能体发送指令：${content}`)}
        onSelectAgent={(agent) =>
          setLastEvent(`已聚焦子智能体：${agent.name}（${agent.currentStep}）`)
        }
        onBriefChange={(_values, fieldId) => setLastEvent(`已编辑任务简报字段：${fieldId}`)}
        onSubmitBrief={(values) =>
          setLastEvent(`已提交并同步任务简报（共 ${Object.keys(values).length} 个字段）`)
        }
        onResetBrief={() => setLastEvent("已重置任务简报至上次同步版本")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
