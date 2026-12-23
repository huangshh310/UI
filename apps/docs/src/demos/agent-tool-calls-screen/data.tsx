/**
 * AgentToolCallsScreen 展示站示例共用数据。
 */
import type { AgentToolCallsData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_TOOL_CALLS_SAMPLE_DATA: AgentToolCallsData = {
  title: "线上排障智能体工具调用工作台",
  subtitle: "组织图实时监控 4 项工具连接状态与结构化入参出参追踪",
  agent: {
    id: "agent-ops-core",
    name: "Atlas 值班排障智能体",
    role: "中心调度智能体",
    model: "atlas-reasoner",
    description: "绑定观测、日志、数据库与告警协同工具",
  },
  tools: [
    {
      id: "tool-metrics",
      name: "时序指标探针",
      category: "指标观测",
      status: "calling",
      callsCount: 24,
      avgLatencyMs: 142,
    },
    {
      id: "tool-logs",
      name: "分布式日志检索",
      category: "日志系统",
      status: "connected",
      callsCount: 39,
      avgLatencyMs: 196,
    },
    {
      id: "tool-sql",
      name: "只读数据库诊断",
      category: "数据存储",
      status: "paused",
      callsCount: 8,
      avgLatencyMs: 265,
    },
    {
      id: "tool-pager",
      name: "值班告警派单网关",
      category: "通知协作",
      status: "failed",
      callsCount: 5,
      avgLatencyMs: 710,
      errorMessage: "Webhook 签名校验失败（403）",
    },
  ],
  calls: [
    {
      id: "tc-301",
      toolId: "tool-metrics",
      toolName: "时序指标探针",
      method: "metrics.range_query",
      timestamp: "16:28:14",
      durationMs: 148,
      status: "running",
      input: {
        metric: "http_server_duration_p99",
        service: "settlement-gateway",
        region: "cn-east-2",
        window: "15m",
      },
      output: {
        status: "streaming",
        samplesCollected: 120,
        latestP99Ms: 1620,
      },
    },
    {
      id: "tc-302",
      toolId: "tool-logs",
      toolName: "分布式日志检索",
      method: "logs.aggregate_errors",
      timestamp: "16:27:56",
      durationMs: 214,
      status: "success",
      input: {
        service: "settlement-gateway",
        level: "ERROR",
        limit: 50,
      },
      output: {
        totalMatches: 412,
        topFingerprint: "ConnectionPoolExhausted",
        ratio: 0.89,
      },
    },
    {
      id: "tc-303",
      toolId: "tool-pager",
      toolName: "值班告警派单网关",
      method: "alert.dispatch_oncall",
      timestamp: "16:27:22",
      durationMs: 710,
      status: "failed",
      input: {
        severity: "P1",
        team: "core-payments",
        summary: "华东结算网关连接池饱和",
      },
      output: {
        httpStatus: 403,
        errorCode: "INVALID_SIGNATURE",
      },
      errorDetail: "网关回调签名密钥已于今日 16:00 轮换，点击上方“一键排查修复”同步最新凭证。",
    },
    {
      id: "tc-304",
      toolId: "tool-sql",
      toolName: "只读数据库诊断",
      method: "pg.stat_activity",
      timestamp: "16:26:40",
      durationMs: 265,
      status: "success",
      input: {
        cluster: "settlement-pg-ro",
        minDurationMs: 1000,
      },
      output: {
        activeQueries: 47,
        longestQueryMs: 14820,
        waitingLocks: 19,
      },
    },
  ],
};

export interface RawToolTelemetryPayload {
  workspaceName: string;
  agentTitle: string;
  agentModel: string;
  connectors: {
    key: string;
    label: string;
    group: string;
    state: "connected" | "calling" | "paused" | "failed";
    hits: number;
    err?: string;
  }[];
  records: {
    seq: string;
    connectorKey: string;
    connectorLabel: string;
    fn: string;
    at: string;
    ms: number;
    ok: boolean;
    args: Record<string, unknown>;
    result: Record<string, unknown>;
  }[];
}

export const RAW_TOOL_TELEMETRY_PAYLOAD: RawToolTelemetryPayload = {
  workspaceName: "文档检索智能体工具监控",
  agentTitle: "知识问答智能体",
  agentModel: "nova-planner-2",
  connectors: [
    { key: "vec", label: "向量检索引擎", group: "检索", state: "calling", hits: 42 },
    { key: "doc", label: "文档切片存储", group: "存储", state: "connected", hits: 31 },
    {
      key: "ocr",
      label: "表格解析服务",
      group: "解析",
      state: "failed",
      hits: 4,
      err: "工作节点超时",
    },
  ],
  records: [
    {
      seq: "rec-1",
      connectorKey: "vec",
      connectorLabel: "向量检索引擎",
      fn: "vector.top_k",
      at: "10:15:02",
      ms: 88,
      ok: true,
      args: { query: "多租户权限隔离", topK: 8 },
      result: { hits: 8, bestScore: 0.93 },
    },
  ],
};
