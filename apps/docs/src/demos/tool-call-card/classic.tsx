"use client";

import { ToolCallCard, ToolCallGroup } from "@matt-ui/motion";

export function ToolCallCardClassic() {
  return (
    <div className="mx-auto w-full max-w-[36rem]">
      <ToolCallGroup defaultOpen label="Classic 工具调用分组" surface="classic">
        <ToolCallCard
          args={{ table: "invoices", limit: 20 }}
          defaultOpen
          duration={310}
          name="query_billing"
          result={{ rows: 20, totalCents: 482000 }}
          status="success"
          summary="20 条账单"
          surface="classic"
        />
        <ToolCallCard
          args={{ channel: "#release-ops" }}
          name="post_slack_digest"
          status="running"
          summary="发送中…"
          surface="classic"
        />
      </ToolCallGroup>
    </div>
  );
}
