"use client";

import {
  ToolAccessMap,
  type AccessTool,
  type AccessToolCall,
  type MapAgent,
} from "@matt-ui/motion";
import { useState } from "react";

const TOOLS: readonly AccessTool[] = [
  { id: "github", name: "GitHub", description: "仓库提交与 PR 审查" },
  { id: "terminal", name: "Terminal", description: "受控沙箱构建与测试命令" },
  { id: "stripe", name: "Stripe", description: "账单与支付接口查询" },
  { id: "db", name: "Database", description: "只读分析数据库检索" },
  { id: "search", name: "Web Search", description: "外部文档与公告检索" },
  { id: "notion", name: "Notion", description: "团队知识库与设计文档" },
  { id: "slack", name: "Slack", description: "频道告警与值守通知" },
  { id: "crm", name: "CRM", description: "企业客户记录同步" },
];

const AGENTS: readonly MapAgent[] = [
  {
    id: "coder",
    name: "编码代理",
    model: "Sonnet 4.5",
    status: "running",
    task: "重构计费页并串联结账回调校验",
    tools: [
      {
        id: "github",
        calls: [
          {
            id: "g1",
            status: "done",
            input: { repo: "billing-web", pr: 418 },
            output: { files: 6 },
            at: "10:12",
            durationMs: 520,
          },
        ],
      },
      {
        id: "terminal",
        calls: [
          {
            id: "t1",
            status: "failed",
            input: { cmd: "pnpm test:checkout" },
            error: "签名密钥环境变量缺失",
            at: "10:13",
            durationMs: 890,
          },
        ],
      },
      {
        id: "stripe",
        calls: [
          {
            id: "s1",
            status: "done",
            input: { api: "checkout.sessions.list" },
            output: { count: 12 },
            at: "10:14",
            durationMs: 730,
          },
        ],
      },
      {
        id: "db",
        calls: [
          {
            id: "d1",
            status: "done",
            input: { sql: "SELECT status FROM invoices LIMIT 5" },
            output: { rows: 5 },
            at: "10:15",
            durationMs: 280,
          },
        ],
      },
      { id: "search" },
    ],
  },
  {
    id: "research",
    name: "研究代理",
    model: "Opus 4.1",
    status: "done",
    task: "汇总近 30 天支付异常工单根因",
    tools: [
      {
        id: "search",
        calls: [
          {
            id: "r1",
            status: "done",
            input: { q: "webhook retry" },
            output: { hits: 9 },
            durationMs: 410,
          },
        ],
      },
      {
        id: "notion",
        calls: [
          {
            id: "r2",
            status: "done",
            input: { page: "incident-log" },
            output: { sections: 4 },
            durationMs: 360,
          },
        ],
      },
      {
        id: "slack",
        calls: [
          {
            id: "r3",
            status: "done",
            input: { channel: "#payments" },
            output: { messages: 24 },
            durationMs: 290,
          },
        ],
      },
      { id: "db" },
    ],
  },
];

export function ToolAccessMapBasic() {
  const [replayNote, setReplayNote] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-2">
      <ToolAccessMap
        agents={AGENTS}
        onReplay={(call: AccessToolCall, _input: string, tool: AccessTool, agent: MapAgent) =>
          setReplayNote(`已触发重放：${agent.name} -> ${tool.name}（调用 ${call.id}）`)
        }
        title="多智能体工具授权地图"
        tools={TOOLS}
      />
      {replayNote ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {replayNote}
        </p>
      ) : null}
    </div>
  );
}
