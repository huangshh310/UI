"use client";

import { ToolActivity, type ActivityDay, type ActivityTool } from "@matt-ui/motion";

const TOOLS: readonly ActivityTool[] = [
  { id: "sql", name: "SQL 查询" },
  { id: "api", name: "Webhook" },
  { id: "mail", name: "通知推送" },
];

const DAYS: readonly ActivityDay[] = [
  { label: "周一", counts: { sql: 22, api: 14, mail: 6 } },
  { label: "周二", counts: { sql: 31, api: 19, mail: 11 } },
  { label: "周三", counts: { sql: 27, api: 16, mail: 8 } },
  { label: "周四", counts: { sql: 44, api: 23, mail: 15 } },
  { label: "周五", counts: { sql: 36, api: 18, mail: 12 } },
];

export function ToolActivityClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <ToolActivity
        days={DAYS}
        surface="classic"
        title="Classic 活跃度托盘"
        tools={TOOLS}
        unit="次"
      />
    </div>
  );
}
