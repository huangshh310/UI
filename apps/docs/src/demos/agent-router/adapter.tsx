"use client";

import { AgentRouter, type AgentRouterData, type RouterRequestStatus } from "@matt-ui/motion";
import { useCallback, useState } from "react";

interface ExternalTicketDeskPayload {
  deskName: string;
  dispatcher: { id: string; title: string; version: string };
  lanes: readonly { id: string; title: string; engine?: string; manual?: boolean }[];
  items: readonly {
    code: string;
    subject: string;
    sender: string;
    stage: RouterRequestStatus;
    laneId: string;
    score: number;
    scoreMap: Record<string, number>;
    note: string;
  }[];
}

const EXTERNAL_PAYLOAD: ExternalTicketDeskPayload = {
  deskName: "企业工单智能分流台",
  dispatcher: { id: "cls-main", title: "意图分类器", version: "cls-3.2" },
  lanes: [
    { id: "billing", title: "账单专家", engine: "fin-mini" },
    { id: "tech", title: "技术支持", engine: "ops-pro" },
    { id: "human", title: "人工坐席", manual: true },
  ],
  items: [
    {
      code: "EXT-101",
      subject: "企业续费发票金额核对",
      sender: "ap@harbor.example",
      stage: "routed",
      laneId: "billing",
      score: 0.94,
      scoreMap: { billing: 0.94, tech: 0.14, human: 0.22 },
      note: "命中续费账单与金额复核规则。",
    },
    {
      code: "EXT-102",
      subject: "单点登录回调报 403",
      sender: "it@cloudline.example",
      stage: "routed",
      laneId: "tech",
      score: 0.91,
      scoreMap: { billing: 0.08, tech: 0.91, human: 0.19 },
      note: "单点登录回调鉴权错误归属技术支持排查。",
    },
    {
      code: "EXT-103",
      subject: "主账号归属权人工变更",
      sender: "legal@meadow.example",
      stage: "escalated",
      laneId: "human",
      score: 0.88,
      scoreMap: { billing: 0.17, tech: 0.12, human: 0.88 },
      note: "主账号归属变更须由人工坐席核验盖章函件。",
    },
  ],
};

const adaptDesk = (raw: ExternalTicketDeskPayload): AgentRouterData => ({
  title: raw.deskName,
  router: {
    id: raw.dispatcher.id,
    name: raw.dispatcher.title,
    model: raw.dispatcher.version,
  },
  agents: raw.lanes.map((lane) => ({
    id: lane.id,
    name: lane.title,
    model: lane.engine,
    human: lane.manual,
  })),
  requests: raw.items.map((item) => ({
    id: item.code,
    title: item.subject,
    from: item.sender,
    status: item.stage,
    agentId: item.laneId,
    confidence: item.score,
    scores: item.scoreMap,
    reason: item.note,
  })),
});

export default function AgentRouterAdapterDemo() {
  const [logs, setLogs] = useState<readonly string[]>([]);

  const handleReroute = useCallback(
    (requestId: string, targetAgentId: string, previousAgentId?: string) => {
      const entry = `工单 ${requestId}：${previousAgentId ?? "未分配"} → ${targetAgentId}`;
      setLogs((prev) => [entry, ...prev].slice(0, 4));
    },
    [],
  );

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-3 p-2">
      <AgentRouter data={EXTERNAL_PAYLOAD} adapter={adaptDesk} onReroute={handleReroute} />
      <div className="rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
        <div className="font-medium text-foreground">改派回调日志（点击上方任意任务卡测试）</div>
        {logs.length > 0 ? (
          <ul className="mt-1 mb-0 list-disc space-y-0.5 pl-4">
            {logs.map((line, index) => (
              <li key={`${line}-${index}`}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 mb-0">暂无手动改派记录</p>
        )}
      </div>
    </div>
  );
}
