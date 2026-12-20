"use client";

import { ToolCallsNetwork, type NetworkAgent, type NetworkCall } from "@matt-ui/motion";

const AGENTS: readonly NetworkAgent[] = [
  { id: "planner", name: "规划器" },
  { id: "retriever", name: "检索器" },
  { id: "executor", name: "执行器" },
];

const CALLS: readonly NetworkCall[] = [
  {
    id: "n1",
    name: "claude-sonnet-4",
    kind: "llm",
    status: "done",
    agent: "planner",
    start: 0,
    end: 1380,
    tokensIn: 4200,
    tokensOut: 780,
    phases: { queued: 35, waiting: 290 },
    request: {
      model: "claude-sonnet-4",
      temperature: 0.2,
      tools: ["search_docs", "query_metrics"],
    },
    response: { stopReason: "tool_use", toolCalls: 2 },
  },
  {
    id: "n2",
    name: "search_docs",
    kind: "tool",
    status: "done",
    agent: "retriever",
    start: 1410,
    end: 1860,
    bytes: 18_432,
    phases: { queued: 12, waiting: 140 },
    request: { query: "多活容灾切换步骤", topK: 6 },
    response: { hits: 6, elapsedMs: 450 },
  },
  {
    id: "n3",
    name: "query_metrics",
    kind: "tool",
    status: "failed",
    agent: "executor",
    start: 1460,
    end: 2340,
    bytes: 1024,
    code: "429",
    phases: { queued: 20, waiting: 520 },
    request: { metric: "gateway_p99_ms", window: "15m" },
    error: "HTTP 429: 查询配额超出上限，请稍后重试",
    retries: [
      { start: 1700, duration: 240, code: "429", error: "Too Many Requests" },
      { start: 2020, duration: 320, code: "429", error: "Quota Exhausted" },
    ],
  },
  {
    id: "n4",
    name: "claude-sonnet-4 · 汇总",
    kind: "llm",
    status: "done",
    agent: "planner",
    start: 2380,
    end: 3420,
    tokensIn: 5600,
    tokensOut: 1120,
    phases: { queued: 45, waiting: 340 },
    request: { model: "claude-sonnet-4", mode: "synthesis" },
    response: { stopReason: "end_turn" },
  },
];

export function ToolCallsNetworkBasic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolCallsNetwork
        agents={AGENTS}
        calls={CALLS}
        defaultOpenId="n3"
        live
        title="调用网络瀑布流"
      />
    </div>
  );
}
