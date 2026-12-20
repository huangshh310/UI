"use client";

import {
  ToolAccessMap,
  type AccessTool,
  type AccessToolCall,
  type MapAgent,
} from "@matt-ui/motion";
import { useState } from "react";

const TOOLS: readonly AccessTool[] = [
  { id: "search", name: "search_docs", description: "检索内部知识库与接口文档" },
  { id: "sql", name: "query_readonly", description: "只读查询分析数据库" },
  { id: "pr", name: "open_pr", description: "创建代码修复拉取请求" },
  { id: "deploy", name: "trigger_deploy", description: "触发灰度环境发布流水线" },
];

const AGENTS: readonly MapAgent[] = [
  {
    id: "research",
    name: "研究代理",
    model: "Sonnet 4.5",
    status: "running",
    task: "定位支付延迟抖动原因",
    tools: [
      {
        id: "search",
        calls: [
          {
            id: "c1",
            status: "done",
            input: { query: "支付连接池超时" },
            output: { hits: 6 },
            at: "10:12:04",
            durationMs: 320,
          },
        ],
      },
      {
        id: "sql",
        calls: [
          {
            id: "c2",
            status: "done",
            input: { sql: "SELECT p99 FROM latency_5m" },
            output: { p99: "842ms" },
            at: "10:12:09",
            durationMs: 610,
          },
        ],
      },
    ],
  },
  {
    id: "fixer",
    name: "修复代理",
    model: "Opus 4.1",
    status: "waiting",
    task: "生成连接池参数调整 PR",
    tools: [
      { id: "search" },
      {
        id: "pr",
        calls: [
          {
            id: "c3",
            status: "failed",
            input: { branch: "fix/pool-size" },
            error: "分支受保护，需要人工确认",
            at: "10:14:21",
            durationMs: 490,
          },
        ],
      },
    ],
  },
];

export function ToolAccessMapBasic() {
  const [replayNote, setReplayNote] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <ToolAccessMap
        agents={AGENTS}
        onReplay={(call: AccessToolCall, _input: string, tool: AccessTool, agent: MapAgent) =>
          setReplayNote(`已触发重放：${agent.name} -> ${tool.name}（调用 ${call.id}）`)
        }
        title="多智能体工具授权与调用映射"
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
