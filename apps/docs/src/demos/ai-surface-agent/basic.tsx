"use client";

/**
 * 示例：AiSurfaceAgent 整合工具调用轨迹、代码差异审阅与敏感动作护栏审批闭环。
 */
import { AiSurfaceAgent } from "@matt-ui/ui";
import { useState } from "react";
import { REVIEW_VIEW } from "./data";

const AiSurfaceAgentBasic = () => {
  const [log, setLog] = useState("");

  return (
    <div className="flex w-full flex-col gap-3">
      <AiSurfaceAgent
        uischema={REVIEW_VIEW}
        onAction={(ev) => setLog(`触发动作 ${ev.actionId}：${JSON.stringify(ev.payload ?? {})}`)}
        onResolve={(ans) => {
          if (ans.status === "submitted") {
            setLog(`审批已通过 (${ans.actionId})：${JSON.stringify(ans.values)}`);
          } else if (ans.status === "cancelled") {
            setLog(`审批已拒绝 (${ans.actionId ?? "cancel"})`);
          }
        }}
      />
      {log && (
        <div
          data-testid="agent-surface-log"
          className="rounded-xl bg-card px-3.5 py-2.5 font-mono text-xs text-foreground shadow-2xs"
        >
          {log}
        </div>
      )}
    </div>
  );
};

export default AiSurfaceAgentBasic;
