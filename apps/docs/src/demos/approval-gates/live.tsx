"use client";

import { ApprovalGates, type ApprovalGate } from "@matt-ui/ui";
import { useState } from "react";

const initial: ApprovalGate[] = [
  {
    id: "deploy",
    agent: "发布智能体",
    kind: "tool",
    action: "部署 api-gateway 2.14.0",
    reason: "会影响生产流量",
    status: "open",
    at: "刚刚",
    input: "kubectl set image deploy/api-gateway api-gateway=registry/api-gateway:2.14.0 -n prod",
    holds: ["切换 10% 流量"],
  },
  {
    id: "notes",
    agent: "文档智能体",
    kind: "file",
    action: "更新变更日志",
    reason: "补充本次发布说明",
    status: "rejected",
    at: "4 分钟前",
    note: "等发布完成后再写",
  },
];
export function ApprovalGatesLive() {
  const [round, setRound] = useState(0);
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ApprovalGates
        key={round}
        gates={initial}
        task="灰度发布 2.14.0"
        live
        onDecide={() => undefined}
      />
      {round === 0 && (
        <button
          type="button"
          onClick={() => setRound(1)}
          className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-[12px] text-muted-foreground underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          查看批准后的状态
        </button>
      )}
    </div>
  );
}
