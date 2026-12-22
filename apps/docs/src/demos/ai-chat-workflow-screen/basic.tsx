"use client";

import { AiChatWorkflowScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, WORKFLOW_SCREEN_SAMPLE_DATA } from "./data";

export default function AiChatWorkflowScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AiChatWorkflowScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={WORKFLOW_SCREEN_SAMPLE_DATA}
        onSelectNode={(id) => setLastEvent(`已聚焦工作流节点：${id}`)}
        onSelectSampleRow={(id) => setLastEvent(`已查看样例行：${id}`)}
        onApplyFix={(id) => setLastEvent(`已应用建议修复：${id}`)}
        onRunSampleTest={() => setLastEvent("已执行样例数据回归测试")}
        onApproveProduction={() => setLastEvent("已批准启用生产数据")}
        onSendMessage={(content) => setLastEvent(`已发送流程需求：${content}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
