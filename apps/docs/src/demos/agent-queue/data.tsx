import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type {
  AgentQueueData,
  QueueJob,
  QueueJobKind,
  QueueRateLimit,
  QueueWorker,
} from "@matt-ui/motion";

export const WORKER_POOL: QueueWorker[] = [
  { id: "w1", name: "Sonnet 5.5", icon: <Claude.Color size={14} /> },
  { id: "w2", name: "GPT-6 Sol", icon: <OpenAI size={14} /> },
  { id: "w3", name: "Gemini 3.8 Flash", icon: <Gemini.Color size={14} /> },
  { id: "w4", name: "Haiku 5", icon: <Claude.Color size={14} /> },
  { id: "w5", name: "Opus 5.5", icon: <Claude.Color size={14} /> },
  { id: "w6", name: "o4-mini", icon: <OpenAI size={14} /> },
];

const TEMPLATES: ReadonlyArray<{ name: string; kind: QueueJobKind; detail: string }> = [
  { name: "提取发票字段 #2215", kind: "llm", detail: "vision-extract" },
  { name: "向量化 240 篇文档", kind: "tool", detail: "pgvector" },
  { name: "同步 HubSpot 商机", kind: "tool", detail: "hubspot.sync" },
  { name: "抓取竞品定价页", kind: "tool", detail: "browser.fetch" },
  { name: "线索评分 · Northwind", kind: "llm", detail: "lead-scorer" },
  { name: "分类 12 封支持邮件", kind: "llm", detail: "triage-v2" },
  { name: "汇总工单 #4964", kind: "llm", detail: "ticket-summary" },
  { name: "起草客户回复 · Hooli", kind: "llm", detail: "reply-draft" },
  { name: "检索退款政策文档", kind: "tool", detail: "docs.search" },
  { name: "核验大额退款审批", kind: "human", detail: "finance-ops" },
  { name: "回归验证支付回调", kind: "agent", detail: "qa-runner" },
];

export function makeJobFromTemplate(index: number, id: string, enqueuedAt: number): QueueJob {
  const tpl = TEMPLATES[index % TEMPLATES.length]!;
  return {
    id,
    name: tpl.name,
    kind: tpl.kind,
    detail: tpl.detail,
    status: "queued",
    enqueuedAt,
    attempt: 1,
    maxAttempts: 3,
    estimate: 4800,
  };
}

function buildHistoryJobs(baseNow: number): QueueJob[] {
  const out: QueueJob[] = [];
  for (let i = 0; i < 42; i += 1) {
    const wave =
      i < 14 ? 82000 - i * 2400 : i < 28 ? 50000 - (i - 14) * 1600 : 22000 - (i - 28) * 1200;
    const enq = baseNow - wave;
    const wait = (i >= 12 && i <= 20) || (i >= 26 && i <= 34) ? 12000 : 3500;
    const start = enq + wait;
    const tpl = TEMPLATES[i % TEMPLATES.length]!;
    out.push({
      id: `hist-${i}`,
      name: tpl.name,
      kind: tpl.kind,
      detail: tpl.detail,
      status: i === 18 || i === 33 ? "failed" : "done",
      enqueuedAt: enq,
      startedAt: start,
      endedAt: Math.min(baseNow - 800, start + 3400),
      attempt: 1,
      maxAttempts: 3,
    });
  }
  return out;
}

function buildActiveJobs(baseNow: number): QueueJob[] {
  const runningSeeds = [
    { id: "run-1", worker: "w1", tpl: 4, waited: 3200, ran: 2800, progress: 0.62 },
    { id: "run-2", worker: "w2", tpl: 7, waited: 2400, ran: 1900, progress: 0.44 },
    { id: "run-3", worker: "w3", tpl: 6, waited: 1800, ran: 1200, progress: 0.28 },
    { id: "run-4", worker: "w4", tpl: 5, waited: 1500, ran: 3600, progress: 0.78 },
  ];
  const running: QueueJob[] = runningSeeds.map((r) => {
    const tpl = TEMPLATES[r.tpl]!;
    return {
      id: r.id,
      name: tpl.name,
      kind: tpl.kind,
      detail: tpl.detail,
      status: "running",
      worker: r.worker,
      enqueuedAt: baseNow - r.waited - r.ran,
      startedAt: baseNow - r.ran,
      progress: r.progress,
      attempt: 1,
      maxAttempts: 3,
      estimate: 4800,
    };
  });
  const queued = Array.from({ length: 11 }, (_, q) => {
    const j = makeJobFromTemplate(q, `q-${q + 1}`, baseNow - (11 - q) * 820);
    if (q === 0) j.priority = "high";
    if (q === 2) j.attempt = 2;
    return j;
  });
  return [...running, ...queued];
}

export function createInitialQueue(baseNow: number): {
  jobs: QueueJob[];
  rateLimits: QueueRateLimit[];
} {
  return {
    jobs: [...buildHistoryJobs(baseNow), ...buildActiveJobs(baseNow)],
    rateLimits: [
      { from: baseNow - 68000, until: baseNow - 56000, label: "触发限流" },
      { from: baseNow - 32000, until: baseNow - 22000, label: "触发限流" },
    ],
  };
}

export const QUEUE_SNAPSHOT_TIME = 1_765_000_000_000;

export function createStaticQueueData(): AgentQueueData {
  const init = createInitialQueue(QUEUE_SNAPSHOT_TIME);
  return {
    jobs: init.jobs,
    workers: WORKER_POOL.slice(0, 4),
    now: QUEUE_SNAPSHOT_TIME,
    rateLimits: init.rateLimits,
    totals: { done: 137, failed: 3 },
  };
}

export interface BrokerQueueResponse {
  serverTimeMs: number;
  summary: { completed: number; errored: number };
  runners: { id: string; label: string }[];
  items: {
    key: string;
    title: string;
    type: QueueJobKind;
    state: "queued" | "running" | "done" | "failed";
    createdMs: number;
    startedMs?: number;
    finishedMs?: number;
    runnerId?: string;
    ratio?: number;
    urgent?: boolean;
  }[];
}

export const BROKER_QUEUE_RESPONSE: BrokerQueueResponse = {
  serverTimeMs: QUEUE_SNAPSHOT_TIME,
  summary: { completed: 84, errored: 1 },
  runners: [
    { id: "r1", label: "Worker #1" },
    { id: "r2", label: "Worker #2" },
  ],
  items: [
    {
      key: "b1",
      title: "生成周报摘要",
      type: "llm",
      state: "running",
      createdMs: QUEUE_SNAPSHOT_TIME - 7000,
      startedMs: QUEUE_SNAPSHOT_TIME - 3100,
      runnerId: "r1",
      ratio: 0.65,
    },
    {
      key: "b2",
      title: "刷新向量索引",
      type: "tool",
      state: "running",
      createdMs: QUEUE_SNAPSHOT_TIME - 6000,
      startedMs: QUEUE_SNAPSHOT_TIME - 2000,
      runnerId: "r2",
      ratio: 0.4,
    },
    {
      key: "b3",
      title: "校验大额退款审批",
      type: "human",
      state: "queued",
      createdMs: QUEUE_SNAPSHOT_TIME - 4200,
      urgent: true,
    },
    {
      key: "b4",
      title: "归档历史工单",
      type: "agent",
      state: "done",
      createdMs: QUEUE_SNAPSHOT_TIME - 25000,
      startedMs: QUEUE_SNAPSHOT_TIME - 22000,
      finishedMs: QUEUE_SNAPSHOT_TIME - 18000,
    },
  ],
};

export const toAgentQueueData = (res: BrokerQueueResponse): AgentQueueData => ({
  now: res.serverTimeMs,
  totals: { done: res.summary.completed, failed: res.summary.errored },
  workers: res.runners.map((runner) => ({ id: runner.id, name: runner.label })),
  jobs: res.items.map((item) => ({
    id: item.key,
    name: item.title,
    kind: item.type,
    status: item.state,
    enqueuedAt: item.createdMs,
    startedAt: item.startedMs,
    endedAt: item.finishedMs,
    worker: item.runnerId,
    progress: item.ratio,
    priority: item.urgent ? "high" : "normal",
  })),
});
