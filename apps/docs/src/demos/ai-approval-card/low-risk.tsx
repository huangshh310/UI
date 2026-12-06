"use client";

/**
 * 示例：AiApprovalCard 低风险 C 端日常日程写入确认（low + compact）。
 */
import { AiApprovalCard } from "@matt-ui/ui";

export default function AiApprovalCardLowRiskDemo() {
  return (
    <div className="w-full max-w-xl">
      <AiApprovalCard
        variant="compact"
        riskLevel="low"
        agentName="Calendar Assistant"
        title="将「京都红叶慢游日程」写入主日历"
        description="将新建 3 条带交通缓冲提醒的日程，并邀请同行的 2 位旅伴（不会修改既有安排）。"
        command="calendar.createEvents({ calendar: '个人出行', count: 3, invitees: 2 })"
        workingDir="Calendar MCP"
      />
    </div>
  );
}
