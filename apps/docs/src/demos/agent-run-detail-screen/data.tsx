/**
 * AgentRunDetailScreen 展示站示例共用数据。
 */
import type { AgentRunDetailData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_RUN_DETAIL_SAMPLE_DATA: AgentRunDetailData = {
  runId: "run-8429",
  title: "Q3 销售漏斗转化归因与异常排查",
  subtitle: "拆解多区域转化链路，定位方案评审阶段流失激增原因并归档复盘摘要",
  agentName: "经营分析主控智能体",
  modelName: "atlas-reasoner-v2",
  startedAtLabel: "14:20:08",
  summary: {
    totalDurationMs: 5400,
    totalCostUsd: 0.0462,
    totalTokens: 21840,
    inputTokens: 16420,
    outputTokens: 5420,
    status: "partial_failed",
  },
  spans: [
    {
      id: "sp-plan",
      name: "拆解归因假设与查询维度",
      kind: "thinking",
      startMs: 0,
      durationMs: 820,
      depth: 0,
      actorName: "经营分析主控智能体",
      tokens: 3120,
      costUsd: 0.0064,
      inputPayload: JSON.stringify(
        {
          prompt: "分析 Q3 华东与华南区商机转化率环比下降 6.8% 的核心驱动因子",
          dimensions: ["region", "industry", "stage", "deal_size"],
        },
        null,
        2,
      ),
      outputPayload: JSON.stringify(
        {
          plan: ["拉取 Q2/Q3 分阶段转化明细", "分派区域深挖子智能体", "写入经营复盘归档表"],
          confidence: 0.94,
        },
        null,
        2,
      ),
    },
    {
      id: "sp-sql",
      name: "查询仓库分阶段漏斗快照",
      kind: "tool_call",
      startMs: 820,
      durationMs: 1180,
      depth: 1,
      actorName: "warehouse.query_metrics",
      tokens: 2140,
      costUsd: 0.0038,
      inputPayload: JSON.stringify(
        {
          table: "analytics.sales_funnel_quarterly",
          filters: { quarter: ["2026-Q2", "2026-Q3"], region: ["华东", "华南"] },
        },
        null,
        2,
      ),
      outputPayload: JSON.stringify(
        {
          rowCount: 1624,
          summary: { eastDropPct: -8.4, southDropPct: -2.1 },
        },
        null,
        2,
      ),
    },
    {
      id: "sp-sub-east",
      name: "华东区丢单样本深挖",
      kind: "sub_agent",
      startMs: 2000,
      durationMs: 1680,
      depth: 1,
      actorName: "区域洞察子智能体",
      tokens: 9280,
      costUsd: 0.0218,
      inputPayload: JSON.stringify(
        { region: "华东", lostDealsSample: 64, focusStage: "方案评审" },
        null,
        2,
      ),
      outputPayload: JSON.stringify(
        {
          topReasons: [
            { reason: "私有化部署周期预估偏长", share: 0.44 },
            { reason: "合规审计清单响应耗时超 5 天", share: 0.31 },
          ],
        },
        null,
        2,
      ),
    },
    {
      id: "sp-synth",
      name: "汇总跨区结论与行动建议",
      kind: "thinking",
      startMs: 3680,
      durationMs: 840,
      depth: 0,
      actorName: "经营分析主控智能体",
      tokens: 4680,
      costUsd: 0.0094,
      inputPayload: JSON.stringify({ subAgentFindings: 2, targetAudience: "经营复盘会" }, null, 2),
      outputPayload: JSON.stringify(
        {
          headline: "华东区方案评审阶段流失贡献了 78% 的季度降幅",
          actions: ["补齐标准私有化部署模板", "前置合规清单自动预填"],
        },
        null,
        2,
      ),
    },
    {
      id: "sp-archive-err",
      name: "写入复盘知识库归档表",
      kind: "failure",
      startMs: 4520,
      durationMs: 880,
      depth: 1,
      actorName: "knowledge_base.upsert_report",
      tokens: 2620,
      costUsd: 0.0048,
      inputPayload: JSON.stringify(
        { reportKey: "q3-funnel-attribution", version: 3, publish: false },
        null,
        2,
      ),
      outputPayload: JSON.stringify(
        { status: 503, errorCode: "WRITE_LOCK_TIMEOUT", retryable: true },
        null,
        2,
      ),
      errorMessage: "知识库归档表写锁等待超过 850ms，操作可幂等重试。",
    },
  ],
};

export interface RawTraceRecordPayload {
  id: string;
  taskLabel: string;
  runner: string;
  totalMs: number;
  cost: number;
  tokens: number;
  nodes: {
    uid: string;
    label: string;
    category: "thinking" | "tool_call" | "sub_agent" | "failure";
    offset: number;
    elapsed: number;
    req: string;
    res: string;
    err?: string;
  }[];
}

export const RAW_TRACE_RECORD_PAYLOAD: RawTraceRecordPayload = {
  id: "trace-5018",
  taskLabel: "客户工单SLA风险巡检",
  runner: "pulse-ops-agent",
  totalMs: 2450,
  cost: 0.0156,
  tokens: 6420,
  nodes: [
    {
      uid: "n-1",
      label: "评估高优工单队列优先级",
      category: "thinking",
      offset: 0,
      elapsed: 650,
      req: '{"queue":"p1-support","openCount":19}',
      res: '{"selectedIds":["TK-402","TK-418"]}',
    },
    {
      uid: "n-2",
      label: "读取工单响应历史",
      category: "tool_call",
      offset: 650,
      elapsed: 1050,
      req: '{"ticketIds":["TK-402","TK-418"]}',
      res: '{"slaAtRisk":["TK-402"]}',
    },
    {
      uid: "n-3",
      label: "派发升级通知子智能体",
      category: "sub_agent",
      offset: 1700,
      elapsed: 750,
      req: '{"ticket":"TK-402","channel":"oncall-bridge"}',
      res: '{"notified":true}',
    },
  ],
};
