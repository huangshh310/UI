"use client";

import type { AgentSequenceData, SeqMessage, SeqParticipant } from "@matt-ui/ui";
import { GithubMark, VercelMark } from "../agent-ledger/brand-marks";

const msg = (
  id: string,
  from: string,
  to: string,
  label: string,
  at: number,
  extra?: Partial<SeqMessage>,
): SeqMessage => ({ id, from, to, label, at, ...extra });

export const SEQUENCE_PARTICIPANTS: SeqParticipant[] = [
  { id: "you", name: "你", kind: "person", description: "提交故障报告，确认修复结果并合并代码。" },
  {
    id: "lead",
    name: "协调员",
    model: "Claude Opus",
    description: "拆分修复步骤，分配排查和编码任务。",
  },
  {
    id: "research",
    name: "研究员",
    model: "Claude Sonnet",
    description: "搜索仓库，定位异常发生的位置。",
  },
  {
    id: "coder",
    name: "开发者",
    model: "GPT-5",
    description: "修复代码，运行测试并创建合并请求。",
  },
  {
    id: "github",
    name: "GitHub",
    kind: "tool",
    logo: <GithubMark />,
    description: "搜索仓库中的符号和代码片段。",
  },
  {
    id: "vercel",
    name: "Vercel",
    kind: "tool",
    logo: <VercelMark />,
    description: "构建分支并生成可访问的预览环境。",
  },
];

export const SEQUENCE_STEPS: SeqMessage[] = [
  msg("ask", "you", "lead", "修复结账页崩溃", 0, {
    detail: "购物车清空后进入结账页，页面崩溃。请定位原因并提交修复。",
  }),
  msg("plan", "lead", "lead", "计划：排查、修复、预览", 2000, {
    detail: "1. 定位崩溃原因\n2. 准备修复分支\n3. 更新代码并验证预览",
  }),
  msg("find", "lead", "research", "定位原因", 3000, {
    frame: "par",
    detail: "追踪购物车清空时结账金额的计算过程。",
  }),
  msg("branch", "lead", "coder", "创建修复分支", 3000, {
    frame: "par",
    detail: "从主分支创建 fix/empty-cart。",
  }),
  msg("search", "research", "github", 'search_code("emptyCart")', 5000, {
    frame: "par",
    detail: '{ "query": "emptyCart", "path": "src/" }',
  }),
  msg("matches", "github", "research", "3 处匹配", 6000, {
    kind: "reply",
    replyTo: "search",
    frame: "par",
    detail: "cart.ts:42\ncheckout.ts:18\ncart.test.ts:14",
  }),
  msg("ready", "coder", "lead", "fix/empty-cart 已就绪", 8000, {
    kind: "reply",
    replyTo: "branch",
    frame: "par",
    detail: "修复分支已创建，工作区干净。",
  }),
  msg("cause", "research", "lead", "cart.ts:42 金额为空", 11000, {
    kind: "reply",
    replyTo: "find",
    frame: "par",
    detail: "空购物车的 total 为 null，渲染金额时调用了 total.toFixed(2)。",
  }),
  msg("fix", "lead", "coder", "处理空购物车", 12000, {
    detail: "为空购物车返回金额 0，补充回归测试并生成预览。",
  }),
  msg("deploy", "coder", "vercel", "deploy_preview()", 31000, {
    frame: "retry",
    detail: '{ "branch": "fix/empty-cart" }',
  }),
  msg("error", "vercel", "coder", "构建失败", 49000, {
    kind: "reply",
    status: "failed",
    replyTo: "deploy",
    frame: "retry",
    detail: "cart.test.ts:14\n预期值为 0，实际为 undefined。",
  }),
  msg("retry", "coder", "vercel", "deploy_preview()", 52000, {
    frame: "retry",
    detail: "已修复空值分支，重新构建 fix/empty-cart。",
  }),
  msg("preview", "vercel", "coder", "预览已就绪", 68000, {
    kind: "reply",
    replyTo: "retry",
    frame: "retry",
    detail: "42 项测试通过，预览环境部署成功。",
  }),
  msg("pr", "coder", "lead", "已创建 PR #482", 70000, {
    kind: "reply",
    replyTo: "fix",
    detail: "空购物车现在显示 0.00，新增的回归测试已通过。",
  }),
  msg("done", "lead", "you", "修复完成，可合并 PR #482", 72000, {
    kind: "reply",
    replyTo: "ask",
    detail: "已在预览环境验证清空购物车后仍可进入结账页。",
  }),
];

export const SEQUENCE_DELAYS = [
  600, 900, 800, 350, 800, 800, 900, 900, 900, 900, 1000, 900, 1000, 900, 900,
];

export const APPROVAL_PARTICIPANTS: SeqParticipant[] = [
  { id: "owner", name: "负责人", kind: "person" },
  {
    id: "review",
    name: "审查助手",
    model: "Claude Sonnet",
    description: "检查发布条件并请求人工批准。",
  },
];

export const APPROVAL_PENDING_MESSAGES: SeqMessage[] = [
  msg("review", "owner", "review", "检查发布条件", 0),
  msg("note", "review", "review", "核对回归结果", 3600000, {
    detail: "所有浏览器回归测试已通过。",
  }),
  msg("approval", "review", "owner", "确认发布窗口", 3725000, {
    status: "waiting",
    detail: "请确认是否按计划在今晚发布。",
  }),
];

export const APPROVAL_DONE_MESSAGES: SeqMessage[] = [
  ...APPROVAL_PENDING_MESSAGES,
  msg("ok", "owner", "review", "已确认", 3740000, { kind: "reply", replyTo: "approval" }),
  msg("complete", "review", "owner", "已安排发布", 3742000, { kind: "reply", replyTo: "review" }),
];

export const SAMPLE_SEQUENCE_DATA: AgentSequenceData = {
  participants: SEQUENCE_PARTICIPANTS.slice(0, 4),
  messages: SEQUENCE_STEPS.slice(0, 4),
};

export interface SpanTraceResponse {
  actors: { uid: string; label: string; category: SeqParticipant["kind"]; engine?: string }[];
  spans: {
    spanId: string;
    caller: string;
    callee: string;
    op: string;
    direction: "call" | "reply";
    parentSpanId?: string;
    offsetMs: number;
    payload?: string;
  }[];
}

export const SPAN_TRACE_RESPONSE: SpanTraceResponse = {
  actors: [
    { uid: "user", label: "Operator", category: "person" },
    { uid: "triage", label: "Triage Agent", category: "agent", engine: "Claude Opus" },
    { uid: "logs", label: "Log Search", category: "tool" },
  ],
  spans: [
    {
      spanId: "s1",
      caller: "user",
      callee: "triage",
      op: "Investigate checkout 500",
      direction: "call",
      offsetMs: 0,
    },
    {
      spanId: "s2",
      caller: "triage",
      callee: "logs",
      op: 'query("status:500 /checkout")',
      direction: "call",
      offsetMs: 1200,
    },
    {
      spanId: "s3",
      caller: "logs",
      callee: "triage",
      op: "14 matching stack traces",
      direction: "reply",
      parentSpanId: "s2",
      offsetMs: 3100,
      payload: "TypeError: Cannot read properties of null (reading 'toFixed')",
    },
    {
      spanId: "s4",
      caller: "triage",
      callee: "user",
      op: "Root cause identified in cart.ts:42",
      direction: "reply",
      parentSpanId: "s1",
      offsetMs: 5400,
    },
  ],
};

export const toAgentSequenceData = (res: SpanTraceResponse): AgentSequenceData => ({
  participants: res.actors.map((actor) => ({
    id: actor.uid,
    name: actor.label,
    kind: actor.category,
    model: actor.engine,
  })),
  messages: res.spans.map((span) => ({
    id: span.spanId,
    from: span.caller,
    to: span.callee,
    label: span.op,
    kind: span.direction,
    replyTo: span.parentSpanId,
    at: span.offsetMs,
    detail: span.payload,
  })),
});
