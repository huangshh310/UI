"use client";

import { ApprovalCard } from "@matt-ui/ui";
import { Rocket } from "lucide-react";
import { useState } from "react";

export default function ApprovalCardDeploy() {
  const [round, setRound] = useState(0);
  const [note, setNote] = useState("等待审批");
  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-2">
      <ApprovalCard
        key={round}
        label="第 4 步 · deploy.production"
        title="部署到生产环境"
        description="api-gateway · 版本 2.14.0"
        risk="high"
        icon={<Rocket size={16} strokeWidth={1.6} />}
        details={[
          { label: "环境", value: "生产 · us-east-2" },
          { label: "影响", value: "4 个服务、约 12 万请求/分钟" },
        ]}
        expiresIn={20}
        allowAlways={false}
        actions="tray"
        onEdit={() => setNote("已转入编辑")}
        onExpire={() => setNote("请求已超时")}
        onDeny={({ reason }) => setNote(reason === "timeout" ? "请求已超时" : "已拒绝部署")}
        onApprove={() => setNote("已批准部署")}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <output>{note}</output>
        <button
          type="button"
          onClick={() => {
            setRound((r) => r + 1);
            setNote("等待审批");
          }}
          className="cursor-pointer border-0 bg-transparent p-0 underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          重新发起
        </button>
      </div>
    </div>
  );
}
