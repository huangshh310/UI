/**
 * TraceWaterfall 示例数据：一次定价页上线运行的跨度树，以及后端原始追踪结构与 adapter。
 */
import type { TraceWaterfallData } from "@matt-ui/ui";

export const START = 1_765_500_000_000;
export const NOW = START + 43_000;

export const LAUNCH_TRACE: TraceWaterfallData = {
  id: "run",
  name: "Orchestrator",
  kind: "agent",
  status: "running",
  start: START,
  model: "Opus 5.5",
  detail: "周五前上线新的定价页面",
  children: [
    {
      id: "plan",
      name: "Plan the launch",
      kind: "llm",
      status: "done",
      start: START + 300,
      end: START + 7_200,
      model: "Opus 5.5",
      cost: 0.12,
      tokensIn: 3_100,
      tokensOut: 940,
      detail: "拆解为调研、文案与结账修复三步",
    },
    {
      id: "researcher",
      name: "Researcher",
      kind: "agent",
      status: "done",
      start: START + 7_500,
      end: START + 24_800,
      model: "Sonnet 5.5",
      cost: 0.07,
      children: [
        {
          id: "search-linear",
          name: "web_search",
          kind: "tool",
          status: "done",
          start: START + 8_000,
          end: START + 13_400,
          cost: 0.005,
          detail: "检索 Linear 定价页结构",
        },
        {
          id: "search-notion",
          name: "web_search",
          kind: "tool",
          status: "done",
          start: START + 8_600,
          end: START + 15_800,
          cost: 0.005,
          detail: "检索 Notion 定价页层级",
        },
        {
          id: "synthesize",
          name: "llm.synthesize",
          kind: "llm",
          status: "done",
          start: START + 16_200,
          end: START + 24_200,
          model: "Sonnet 5.5",
          cost: 0.06,
          tokensIn: 12_400,
          tokensOut: 2_100,
          input: "对比两份定价页结构",
          output: "三档定价 + 用量表为最优结构",
        },
      ],
    },
    {
      id: "coder",
      name: "Coder",
      kind: "agent",
      status: "running",
      start: START + 25_100,
      model: "GPT-6 Sol",
      cost: 0.14,
      children: [
        {
          id: "branch",
          name: "create_branch",
          kind: "tool",
          status: "done",
          start: START + 25_600,
          end: START + 27_700,
          detail: "GitHub · feat/pricing-page",
        },
        {
          id: "checkout",
          name: "run_checkout_tests",
          kind: "tool",
          status: "failed",
          start: START + 28_000,
          end: START + 36_400,
          error: "2 个结账用例超时，未应用的优惠券未生效",
        },
        {
          id: "fix",
          name: "llm.fix",
          kind: "llm",
          status: "running",
          start: START + 37_000,
          model: "GPT-6 Sol",
          cost: 0.09,
          tokensIn: 18_600,
          detail: "正在重写优惠券应用逻辑",
        },
      ],
    },
  ],
};

/** 后端追踪接口的原始结构：扁平跨度列表，以 parentId 表达嵌套，时间为秒 */
export interface OtelSpanRow {
  spanId: string;
  parentId: string | null;
  operation: string;
  type: "agent" | "llm" | "tool";
  state: "OK" | "ERROR" | "UNSET";
  startSec: number;
  endSec: number | null;
  usd?: number;
  model?: string;
  message?: string;
}

export const OTEL_SPANS: OtelSpanRow[] = [
  {
    spanId: "s1",
    parentId: null,
    operation: "support.triage",
    type: "agent",
    state: "OK",
    startSec: 0,
    endSec: 9.4,
    model: "Sonnet 5.5",
  },
  {
    spanId: "s2",
    parentId: "s1",
    operation: "classify_ticket",
    type: "llm",
    state: "OK",
    startSec: 0.2,
    endSec: 2.1,
    usd: 0.012,
    model: "Haiku 5",
  },
  {
    spanId: "s3",
    parentId: "s1",
    operation: "crm.lookup",
    type: "tool",
    state: "OK",
    startSec: 2.2,
    endSec: 3.6,
  },
  {
    spanId: "s4",
    parentId: "s1",
    operation: "billing.refund",
    type: "tool",
    state: "ERROR",
    startSec: 3.7,
    endSec: 6.0,
    message: "Refund API returned 409 conflict",
  },
  {
    spanId: "s5",
    parentId: "s1",
    operation: "draft_reply",
    type: "llm",
    state: "OK",
    startSec: 6.1,
    endSec: 9.3,
    usd: 0.034,
    model: "Sonnet 5.5",
  },
];

/** adapter：把扁平 OTel 风格跨度列表还原为 TraceWaterfallData 跨度树 */
export const toTraceWaterfall = (rows: OtelSpanRow[]): TraceWaterfallData => {
  const toSpan = (row: OtelSpanRow): TraceWaterfallData => ({
    id: row.spanId,
    name: row.operation,
    kind: row.type,
    status: row.state === "ERROR" ? "failed" : row.endSec === null ? "running" : "done",
    start: row.startSec * 1000,
    end: row.endSec === null ? undefined : row.endSec * 1000,
    cost: row.usd,
    model: row.model,
    error: row.message,
    children: rows.filter((child) => child.parentId === row.spanId).map(toSpan),
  });
  const root = rows.find((row) => row.parentId === null);
  if (!root) throw new Error("trace has no root span");
  return toSpan(root);
};
