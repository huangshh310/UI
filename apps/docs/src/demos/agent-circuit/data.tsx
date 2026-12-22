"use client";

import type { AgentCircuitData, AgentCircuitStep, AgentCircuitTool } from "@matt-ui/motion";
import { CreditCard, Headphones, Mail } from "lucide-react";
import { ClaudeIcon, OpenAiIcon } from "../_shared/ai-brand-icons";

export const REFUND_TOOLS: AgentCircuitTool[] = [
  {
    id: "desk",
    name: "Zendesk",
    kind: "service",
    color: "#0ea5c6",
    icon: <Headphones className="size-3.5" aria-hidden="true" />,
  },
  {
    id: "pay",
    name: "Stripe",
    kind: "service",
    color: "#635bff",
    icon: <CreditCard className="size-3.5" aria-hidden="true" />,
  },
  {
    id: "rule",
    name: "退款规则",
    kind: "rule",
    badge: "$25",
    color: "#8a8a93",
  },
  {
    id: "approver",
    name: "林致远",
    kind: "person",
    color: "#f5a524",
    icon: (
      <span className="text-[10px] font-semibold leading-none text-foreground" aria-hidden="true">
        林
      </span>
    ),
  },
  {
    id: "mail",
    name: "Resend",
    kind: "service",
    color: "#d946ef",
    icon: <Mail className="size-3.5" aria-hidden="true" />,
  },
];

const INITIAL_READ_STEPS: AgentCircuitStep[] = [
  {
    id: "read-ticket",
    tool: "desk",
    op: "get_ticket",
    arg: "#4821",
    latency: 88,
    duration: 420,
    result: "#4821 · 申请退款 $38.00",
  },
  {
    id: "read-charge",
    tool: "pay",
    op: "get_charge",
    arg: "ch_9a3f",
    latency: 412,
    duration: 520,
    result: "ch_9a3f · $38.00 可退",
  },
  {
    id: "check-rule",
    tool: "rule",
    op: "evaluate",
    arg: "$38.00",
    latency: 12,
    duration: 360,
    result: "$38 超出 $25 自动审批上限",
  },
  {
    id: "ask-human",
    tool: "approver",
    op: "request_approval",
    arg: "审批 $38.00",
    latency: 251_000,
    duration: 620,
    result: "林致远已批准：“客户反馈明确”",
  },
];

const TIMEOUT_STEPS: AgentCircuitStep[] = [
  {
    id: "refund-try-1",
    tool: "pay",
    op: "create_refund",
    arg: "$38.00 · 第 1/3 次",
    latency: 30_000,
    duration: 560,
    fail: true,
    result: "30 秒网关超时",
  },
  {
    id: "refund-try-2",
    tool: "pay",
    op: "create_refund",
    arg: "$38.00 · 第 2/3 次",
    latency: 30_000,
    duration: 560,
    fail: true,
    result: "30 秒网关超时",
  },
  {
    id: "refund-try-3",
    tool: "pay",
    op: "create_refund",
    arg: "$38.00 · 第 3/3 次",
    latency: 30_000,
    duration: 560,
    fail: true,
    result: "30 秒网关超时",
  },
];

const FINISH_WRITE_STEPS: AgentCircuitStep[] = [
  {
    id: "refund-ok",
    tool: "pay",
    op: "create_refund",
    arg: "$38.00",
    latency: 361,
    duration: 520,
    write: true,
    result: "re_3QmT · $38.00 退款成功",
  },
  {
    id: "solve-ticket",
    tool: "desk",
    op: "solve_ticket",
    arg: "#4821",
    latency: 95,
    duration: 420,
    write: true,
    result: "#4821 已标记解决",
  },
  {
    id: "send-receipt",
    tool: "mail",
    op: "send_receipt",
    arg: "customer@example.com",
    latency: 140,
    duration: 460,
    write: true,
    result: "退款回执邮件已送达",
  },
];

const BASE_CIRCUIT: Omit<AgentCircuitData, "steps"> = {
  agent: "Juno",
  task: "工单 #4821 退款处理",
  model: {
    name: "claude-opus-4",
    color: "#d97757",
    icon: <ClaudeIcon className="size-3.5" />,
  },
  tools: REFUND_TOOLS,
  startedAt: 13 * 3600 + 58 * 60 + 2,
  outcome: { done: "已退款 $38", stopped: "未完成退款" },
};

/** 经历 3 次 30s 超时后中止的运行记录 */
export const FAILED_REFUND_CIRCUIT: AgentCircuitData = {
  ...BASE_CIRCUIT,
  steps: [...INITIAL_READ_STEPS, ...TIMEOUT_STEPS],
};

/** 断点续跑（from=7）后的完整成功记录 */
export const RECOVERED_REFUND_CIRCUIT: AgentCircuitData = {
  ...BASE_CIRCUIT,
  steps: [...INITIAL_READ_STEPS, ...TIMEOUT_STEPS, ...FINISH_WRITE_STEPS],
};

/** 干净 7 步直通成功记录 */
export const CLEAN_REFUND_CIRCUIT: AgentCircuitData = {
  ...BASE_CIRCUIT,
  steps: [...INITIAL_READ_STEPS, ...FINISH_WRITE_STEPS],
};

export interface RawOrchestratorRun {
  worker: string;
  goal: string;
  engine: string;
  startedSec: number;
  endpoints: {
    key: string;
    label: string;
    category: "service" | "rule" | "person";
    badge?: string;
  }[];
  calls: {
    endpoint: string;
    latencyMs: number;
    mutates?: boolean;
    output: string;
  }[];
}

export const RAW_ORCHESTRATOR_RUN: RawOrchestratorRun = {
  worker: "Atlas",
  goal: "Invoice #9042 reconciliation",
  engine: "gpt-5-mini",
  startedSec: 9 * 3600 + 14 * 60 + 35,
  endpoints: [
    { key: "erp", label: "NetSuite", category: "service" },
    { key: "policy", label: "Audit policy", category: "rule", badge: "$1k" },
    { key: "ledger", label: "Ledger API", category: "service" },
  ],
  calls: [
    { endpoint: "erp", latencyMs: 146, output: "Fetched invoice #9042 ($840)" },
    { endpoint: "policy", latencyMs: 9, output: "Within $1k auto-approve limit" },
    { endpoint: "ledger", latencyMs: 284, mutates: true, output: "Posted journal #J-771" },
  ],
};

export const toAgentCircuit = (raw: RawOrchestratorRun): AgentCircuitData => ({
  agent: raw.worker,
  task: raw.goal,
  model: {
    name: raw.engine,
    color: "var(--ui-palette-blue)",
    icon: <OpenAiIcon className="size-3.5" />,
  },
  startedAt: raw.startedSec,
  tools: raw.endpoints.map((ep) => ({
    id: ep.key,
    name: ep.label,
    kind: ep.category,
    badge: ep.badge,
  })),
  steps: raw.calls.map((c, index) => ({
    id: `raw-${index}`,
    tool: c.endpoint,
    latency: c.latencyMs,
    write: c.mutates,
    result: c.output,
  })),
  outcome: { done: "Reconciled $840", stopped: "Blocked" },
});
