"use client";

import { AgentOrgChart, type OrgEscalation } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_ESCALATIONS, ORG_NODES } from "./data";

export function AgentOrgChartBasic() {
  const [escalations, setEscalations] = useState<OrgEscalation[]>(INITIAL_ESCALATIONS);
  const [log, setLog] = useState("点击「周诺」或任意节点卡片查看汇报链与升级审批。");

  function handleApprove(esc: OrgEscalation) {
    setEscalations((prev) => prev.filter((item) => item.id !== esc.id));
    setLog(`已批准升级请求：${esc.label ?? esc.from}`);
  }

  function handleReply(esc: OrgEscalation) {
    setEscalations((prev) => prev.filter((item) => item.id !== esc.id));
    setLog(`已回复并退回补充凭证：${esc.label ?? esc.from}`);
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl bg-muted/35 p-3 sm:p-5">
      <AgentOrgChart
        title="运营与研发团队"
        nodes={ORG_NODES}
        escalations={escalations}
        onApprove={handleApprove}
        onReply={handleReply}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span data-org-log="">{log}</span>
        {escalations.length === 0 ? (
          <button
            type="button"
            onClick={() => {
              setEscalations(INITIAL_ESCALATIONS);
              setLog("已重新发起退款升级请求。");
            }}
            className="cursor-pointer rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            重新触发升级
          </button>
        ) : null}
      </div>
    </div>
  );
}
