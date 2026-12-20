"use client";

import { AiApprovalCard } from "@matt-ui/ui";
import { useState } from "react";
import { REGISTRY_CHECK_OPTIONS } from "./data";

export default function AiApprovalCardBasicDemo() {
  const [message, setMessage] = useState("");
  return (
    <div className="grid w-full max-w-xl gap-2">
      <AiApprovalCard
        title="授权执行 Registry 发布校验"
        description="Agent 请求执行受保护指令，请确认授权范围。"
        agentName="Core Agent · Bash"
        workingDir="~/work/UI"
        command="pnpm registry:validate --strict"
        options={REGISTRY_CHECK_OPTIONS}
        countdown={90}
        onApprove={(optionId) => setMessage(`已提交批准：${optionId}`)}
        onReject={() => setMessage("已通知 Agent 放弃执行")}
        onReset={() => setMessage("")}
        onExpire={() => setMessage("审批超时，Agent 已暂停")}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
