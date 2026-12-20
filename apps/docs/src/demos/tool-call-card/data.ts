/**
 * ToolCallCard 示例数据。正式组件不内置任何调用记录，这里的数据只服务于展示站示例。
 */
import type { ToolCallCardData } from "@matt-ui/motion";

export const SEARCH_CALL: ToolCallCardData = {
  name: "search_knowledge_base",
  state: "success",
  summary: "命中 5 篇文档",
  duration: 420,
  args: { query: "OAuth2 PKCE 刷新令牌轮换", topK: 5 },
  result: { matched: 5, topScore: 0.94 },
};

export const READ_FILE_CALL: ToolCallCardData = {
  name: "read_file",
  state: "success",
  summary: "148 行",
  duration: 260,
  args: { path: "src/auth/token-store.ts" },
  result: { lines: 148, encoding: "utf-8" },
};

export const VERIFY_CALL_FAILED: ToolCallCardData = {
  name: "verify_token_endpoint",
  state: "error",
  summary: "503 超时",
  duration: 1160,
  args: { endpoint: "https://api.example.com/v2/tokens/verify" },
  failure: "HTTP 503: 上游鉴权网关暂时不可用",
};

export const VERIFY_CALL_RETRIED: ToolCallCardData = {
  ...VERIFY_CALL_FAILED,
  state: "success",
  summary: "重试成功",
  failure: undefined,
  result: { ok: true, latencyMs: 184 },
};

export const BILLING_CALL: ToolCallCardData = {
  name: "query_billing",
  state: "success",
  summary: "20 条账单",
  duration: 310,
  args: { table: "invoices", limit: 20 },
  result: { rows: 20, totalCents: 482000 },
};

export const SLACK_CALL: ToolCallCardData = {
  name: "post_slack_digest",
  state: "running",
  summary: "发送中…",
  args: { channel: "#release-ops" },
};

/** 模拟智能体运行时推送的原始事件结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface AgentToolEvent {
  tool_name: string;
  phase: "started" | "completed" | "failed";
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error_message?: string;
  latency_ms?: number;
}

export const AGENT_TOOL_EVENTS: AgentToolEvent[] = [
  {
    tool_name: "lookup_customer",
    phase: "completed",
    input: { email: "ops@acme.dev" },
    output: { id: "cus_8213", plan: "team" },
    latency_ms: 230,
  },
  {
    tool_name: "refund_invoice",
    phase: "failed",
    input: { invoice: "in_5521", amount: 4900 },
    error_message: "Stripe: charge already refunded",
    latency_ms: 640,
  },
];

const PHASE_TO_STATE = { started: "running", completed: "success", failed: "error" } as const;

export const toToolCall = (event: AgentToolEvent): ToolCallCardData => ({
  name: event.tool_name,
  state: PHASE_TO_STATE[event.phase],
  args: event.input,
  result: event.output,
  failure: event.error_message,
  duration: event.latency_ms,
});
