/**
 * TokenFlow 示例数据。正式组件不内置任何流向数据，这里的数据只服务于展示站示例。
 */
import type { TokenFlowData, TokenLink } from "@matt-ui/motion";

export const CONTEXT_FLOW_BASE_LINKS: readonly TokenLink[] = [
  { from: "sys", to: "sonnet", tokens: 14_000, cost: 0.07 },
  { from: "user", to: "sonnet", tokens: 6_000, cost: 0.03 },
  { from: "agent", to: "sonnet", tokens: 13_600, cost: 0.06 },
  { from: "tool", to: "sonnet", tokens: 112_000, cost: 0.62 },
  { from: "tool", to: "gpt", tokens: 38_000, cost: 0.19 },
  { from: "tool", to: "flash", tokens: 20_000, cost: 0.01 },
  { from: "file", to: "sonnet", tokens: 48_000, cost: 0.28 },
  { from: "file", to: "flash", tokens: 48_000, cost: 0.03 },
  { from: "mem", to: "gpt", tokens: 18_600, cost: 0.09 },
  { from: "mem", to: "flash", tokens: 4_000, cost: 0.01 },
  { from: "sonnet", to: "delivered", tokens: 148_000, cost: 0.72 },
  { from: "sonnet", to: "retried", tokens: 40_000, cost: 0.21 },
  { from: "sonnet", to: "wasted", tokens: 5_600, cost: 0.03 },
  { from: "gpt", to: "delivered", tokens: 38_000, cost: 0.19 },
  { from: "gpt", to: "retried", tokens: 17_200, cost: 0.08 },
  { from: "gpt", to: "wasted", tokens: 1_400, cost: 0.01 },
  { from: "flash", to: "delivered", tokens: 68_000, cost: 0.04 },
  { from: "flash", to: "wasted", tokens: 4_000, cost: 0.01 },
];

export const CONTEXT_FLOW_DATA: TokenFlowData = {
  sources: [
    { id: "sys", label: "系统提示词", kind: "system" },
    { id: "user", label: "用户输入", kind: "user" },
    { id: "agent", label: "代理轮次", kind: "agent" },
    { id: "tool", label: "工具返回", kind: "tool" },
    { id: "file", label: "文档检索", kind: "file" },
    { id: "mem", label: "长期记忆", kind: "memory" },
  ],
  models: [
    { id: "sonnet", label: "Sonnet 4.5", price: 6 },
    { id: "gpt", label: "GPT-5.5", price: 5 },
    { id: "flash", label: "Flash 3", price: 0.6 },
  ],
  outcomes: [
    { id: "delivered", label: "有效交付", tone: "delivered" },
    { id: "retried", label: "重试消耗", tone: "retried" },
    { id: "wasted", label: "取消浪费", tone: "wasted" },
  ],
  links: CONTEXT_FLOW_BASE_LINKS,
  previous: { tokens: 381_000, cost: 1.72 },
};

export const CLASSIC_FLOW_DATA: TokenFlowData = {
  sources: [
    { id: "agent", label: "代理历史", kind: "agent" },
    { id: "mem", label: "长期记忆", kind: "memory" },
  ],
  models: [{ id: "pro", label: "Pro 推理模型", price: 5 }],
  outcomes: [
    { id: "ok", label: "有效交付", tone: "delivered" },
    { id: "retry", label: "重试消耗", tone: "retried" },
  ],
  links: [
    { from: "agent", to: "pro", tokens: 42_000, cost: 0.21 },
    { from: "mem", to: "pro", tokens: 18_000, cost: 0.09 },
    { from: "pro", to: "ok", tokens: 52_000, cost: 0.26 },
    { from: "pro", to: "retry", tokens: 8_000, cost: 0.04 },
  ],
};

export interface BillingFlowApiResponse {
  baseline: { token_count: number; amount_usd: number };
  channels: { id: string; title: string; category: "user" | "tool" }[];
  engines: { id: string; title: string; rate_per_m: number }[];
  buckets: { id: string; title: string; status: "delivered" | "retried" }[];
  transfers: { src: string; dst: string; token_count: number; amount_usd: number }[];
}

export const BILLING_FLOW_API_RESPONSE: BillingFlowApiResponse = {
  baseline: { token_count: 95_000, amount_usd: 0.44 },
  channels: [
    { id: "u", title: "User prompt", category: "user" },
    { id: "t", title: "Tool outputs", category: "tool" },
  ],
  engines: [{ id: "eng1", title: "Reasoning Engine", rate_per_m: 4.5 }],
  buckets: [
    { id: "ok", title: "Delivered", status: "delivered" },
    { id: "retry", title: "Retried", status: "retried" },
  ],
  transfers: [
    { src: "u", dst: "eng1", token_count: 28_000, amount_usd: 0.13 },
    { src: "t", dst: "eng1", token_count: 72_000, amount_usd: 0.32 },
    { src: "eng1", dst: "ok", token_count: 86_000, amount_usd: 0.39 },
    { src: "eng1", dst: "retry", token_count: 14_000, amount_usd: 0.06 },
  ],
};

export const toTokenFlowData = (res: BillingFlowApiResponse): TokenFlowData => ({
  sources: res.channels.map((c) => ({ id: c.id, label: c.title, kind: c.category })),
  models: res.engines.map((e) => ({ id: e.id, label: e.title, price: e.rate_per_m })),
  outcomes: res.buckets.map((b) => ({ id: b.id, label: b.title, tone: b.status })),
  links: res.transfers.map((t) => ({
    from: t.src,
    to: t.dst,
    tokens: t.token_count,
    cost: t.amount_usd,
  })),
  previous: { tokens: res.baseline.token_count, cost: res.baseline.amount_usd },
});
