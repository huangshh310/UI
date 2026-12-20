/**
 * ToolCallsNetwork 示例数据。正式组件不内置任何调用记录，这里的数据只服务于展示站示例。
 */
import type { NetworkAgent, NetworkCall, ToolCallsNetworkData } from "@matt-ui/motion";

const RESEARCH_AGENTS: readonly NetworkAgent[] = [
  { id: "planner", name: "规划器", color: "var(--ui-trail-strong)" },
  { id: "retriever", name: "检索器", color: "var(--ui-context-file)" },
  { id: "executor", name: "执行器", color: "var(--ui-warning)" },
  { id: "coder", name: "编码器", color: "var(--ui-success)" },
];

const RESEARCH_CALLS: readonly NetworkCall[] = [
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

export const RESEARCH_NETWORK: ToolCallsNetworkData = {
  calls: RESEARCH_CALLS,
  agents: RESEARCH_AGENTS,
};

const ONCALL_AGENTS: readonly NetworkAgent[] = [{ id: "bot", name: "值守代理" }];

const ONCALL_CALLS: readonly NetworkCall[] = [
  {
    id: "c1",
    name: "gpt-4.1-mini",
    kind: "llm",
    status: "done",
    agent: "bot",
    start: 0,
    end: 820,
    tokensIn: 1400,
    tokensOut: 320,
    request: { prompt: "检查队列积压状态" },
    response: { action: "inspect_queue" },
  },
  {
    id: "c2",
    name: "inspect_queue",
    kind: "tool",
    status: "running",
    agent: "bot",
    start: 850,
    end: 1450,
    bytes: 4096,
    request: { queue: "billing-events" },
  },
];

export const ONCALL_NETWORK: ToolCallsNetworkData = { calls: ONCALL_CALLS, agents: ONCALL_AGENTS };

/** 模拟链路追踪后端返回的原始 span 结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface TraceSpan {
  span_id: string;
  operation: string;
  service: string;
  start_ms: number;
  end_ms: number;
  ok: boolean;
  http_status?: number;
  attributes?: Record<string, string | number>;
}

export const TRACE_SPANS: TraceSpan[] = [
  { span_id: "a1", operation: "gpt-4.1", service: "router", start_ms: 0, end_ms: 940, ok: true },
  {
    span_id: "a2",
    operation: "vector.search",
    service: "retriever",
    start_ms: 960,
    end_ms: 1240,
    ok: true,
    attributes: { index: "support-kb", topK: 8 },
  },
  {
    span_id: "a3",
    operation: "crm.lookup",
    service: "retriever",
    start_ms: 980,
    end_ms: 1720,
    ok: false,
    http_status: 504,
    attributes: { account: "acme-corp" },
  },
];

export const toNetworkData = (spans: TraceSpan[]): ToolCallsNetworkData => ({
  agents: [
    { id: "router", name: "Router" },
    { id: "retriever", name: "Retriever" },
  ],
  calls: spans.map((span) => ({
    id: span.span_id,
    name: span.operation,
    kind: span.operation.startsWith("gpt") ? "llm" : "tool",
    status: span.ok ? "done" : "failed",
    agent: span.service,
    start: span.start_ms,
    end: span.end_ms,
    code: span.http_status ? String(span.http_status) : undefined,
    request: span.attributes,
    error: span.ok ? undefined : `HTTP ${span.http_status ?? 500}`,
  })),
});
