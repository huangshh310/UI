"use client";

import { ToolCallsNetwork, type NetworkAgent, type NetworkCall } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const AGENTS: readonly NetworkAgent[] = [
  { id: "planner", name: "规划器", color: "var(--ui-trail-strong)" },
  { id: "retriever", name: "检索器", color: "var(--ui-context-file)" },
  { id: "executor", name: "执行器", color: "var(--ui-warning)" },
  { id: "coder", name: "编码器", color: "var(--ui-success)" },
];

const BASE_CALLS: readonly NetworkCall[] = [
  {
    id: "n1",
    name: "claude-sonnet-4",
    detail: "拆解跨区容灾与账单核对计划…",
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
      tools: ["search_docs", "query_metrics", "github.search_code"],
    },
    response: { stopReason: "tool_use", toolCalls: 2 },
  },
  {
    id: "n2",
    name: "notion.fetch_page",
    detail: "多活容灾切换 SOP 文档",
    kind: "tool",
    status: "done",
    agent: "retriever",
    start: 1410,
    end: 1860,
    bytes: 18_432,
    phases: { queued: 12, waiting: 140 },
    request: { pageId: "doc_failover_sop", includeBlocks: true },
    response: { blocks: 16, elapsedMs: 450 },
  },
  {
    id: "n3",
    name: "query_metrics",
    detail: "gateway_p99_ms · 15m",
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
    name: "github.search_code",
    detail: "round( path:billing/",
    kind: "tool",
    status: "done",
    agent: "retriever",
    start: 2390,
    end: 2920,
    bytes: 9_216,
    phases: { queued: 15, waiting: 185 },
    request: { q: "round( path:billing/", repo: "acme/billing", perPage: 30 },
    response: { totalCount: 4, files: ["tax.ts", "invoice.ts"] },
  },
  {
    id: "n5",
    name: "gemini-2.5-pro",
    detail: "交叉比对出站流量账单与日志…",
    kind: "llm",
    status: "done",
    agent: "planner",
    start: 2960,
    end: 4120,
    tokensIn: 6800,
    tokensOut: 1420,
    phases: { queued: 42, waiting: 360 },
    request: { model: "gemini-2.5-pro", mode: "root_cause_plan" },
    response: { stopReason: "tool_use", toolCalls: 1 },
  },
  {
    id: "n6",
    name: "browser.open",
    detail: "billing.acme.dev/invoices",
    kind: "tool",
    status: "done",
    agent: "retriever",
    start: 4160,
    end: 4760,
    bytes: 14_200,
    phases: { queued: 14, waiting: 160 },
    request: { url: "https://billing.acme.dev/invoices", waitUntil: "networkidle" },
    response: { status: 200, bytes: 14_200 },
  },
  {
    id: "n7",
    name: "shell.run",
    detail: "pnpm --filter billing test",
    kind: "tool",
    status: "done",
    agent: "coder",
    start: 4820,
    end: 5540,
    bytes: 4_096,
    phases: { queued: 18, waiting: 220 },
    request: { cmd: "pnpm --filter billing test tax.spec.ts" },
    response: { exitCode: 0, passed: 14 },
  },
  {
    id: "n8",
    name: "gpt-5.2-codex",
    detail: "生成修复补丁并汇总报告…",
    kind: "llm",
    status: "running",
    agent: "coder",
    start: 5600,
    tokensIn: 5600,
    tokensOut: 640,
    phases: { queued: 38, waiting: 260 },
    request: { model: "gpt-5.2-codex", mode: "patch_and_summary" },
  },
];

export function ToolCallsNetworkBasic() {
  const [liveNow, setLiveNow] = useState(6400);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveNow((prev) => (prev >= 7800 ? 6100 : prev + 220));
    }, 550);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <ToolCallsNetwork agents={AGENTS} calls={BASE_CALLS} defaultOpenId="n4" live now={liveNow} />
    </div>
  );
}
