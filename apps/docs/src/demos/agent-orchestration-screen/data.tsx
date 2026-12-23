/**
 * AgentOrchestrationScreen 展示站示例共用数据。
 */
import type { AgentOrchestrationData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_ORCHESTRATION_SAMPLE_DATA: AgentOrchestrationData = {
  runId: "run-2048",
  title: "线上告警根因定位与修复编排",
  subtitle: "主控调度 → 日志聚类与指标回放并行执行 → 变更回滚验证",
  runState: "running",
  agents: [
    {
      id: "ag-coordinator",
      name: "主控调度智能体",
      role: "总控规划",
      model: "nova-planner-2",
      status: "completed",
      currentTask: "已根据告警指纹拆分 2 路并行排障分支",
      subtasks: [
        { id: "sub-1", title: "提取告警上下文与影响范围", status: "completed", durationMs: 180 },
        { id: "sub-2", title: "编排日志与指标并行采样计划", status: "completed", durationMs: 240 },
        { id: "sub-3", title: "汇合子智能体诊断结论", status: "running", durationMs: 310 },
      ],
      contextUsedTokens: 21400,
      contextLimitTokens: 64000,
      inputTokens: 15200,
      outputTokens: 6200,
      costUsd: 0.0218,
      latencyMs: 420,
    },
    {
      id: "ag-logs",
      parentId: "ag-coordinator",
      name: "日志聚类检索智能体",
      role: "日志分析",
      model: "atlas-reasoner",
      status: "completed",
      currentTask: "已完成最近 15 分钟 502 错误堆栈聚类",
      subtasks: [
        { id: "sub-4", title: "拉取网关错误日志分片", status: "completed", durationMs: 320 },
        { id: "sub-5", title: "定位上游连接池耗尽堆栈", status: "completed", durationMs: 540 },
      ],
      contextUsedTokens: 43200,
      contextLimitTokens: 64000,
      inputTokens: 34800,
      outputTokens: 8400,
      costUsd: 0.0365,
      latencyMs: 860,
    },
    {
      id: "ag-metrics",
      parentId: "ag-coordinator",
      name: "指标异常回放智能体",
      role: "时序诊断",
      model: "atlas-reasoner",
      status: "running",
      currentTask: "正在比对发布窗口前后 P99 延迟拐点",
      subtasks: [
        { id: "sub-6", title: "查询核心链路 P99 延迟序列", status: "completed", durationMs: 290 },
        { id: "sub-7", title: "交叉关联数据库连接数曲线", status: "running", durationMs: 640 },
        { id: "sub-8", title: "输出根因置信度评分", status: "waiting" },
      ],
      contextUsedTokens: 56100,
      contextLimitTokens: 64000,
      inputTokens: 44600,
      outputTokens: 11500,
      costUsd: 0.0524,
      latencyMs: 930,
    },
    {
      id: "ag-verify",
      parentId: "ag-logs",
      name: "回滚预案校验智能体",
      role: "安全验证",
      model: "pulse-fast",
      status: "waiting",
      currentTask: "等待指标回放结论确认变更批次",
      subtasks: [
        { id: "sub-9", title: "生成灰度回滚配置补丁", status: "waiting" },
        { id: "sub-10", title: "在隔离沙箱执行健康探针", status: "waiting" },
      ],
      contextUsedTokens: 6400,
      contextLimitTokens: 32000,
      inputTokens: 4900,
      outputTokens: 1500,
      costUsd: 0.0054,
      latencyMs: 145,
    },
  ],
  edges: [
    { id: "e-log", sourceId: "ag-coordinator", targetId: "ag-logs", label: "堆栈检索" },
    { id: "e-met", sourceId: "ag-coordinator", targetId: "ag-metrics", label: "时序比对" },
    { id: "e-ver", sourceId: "ag-logs", targetId: "ag-verify", label: "回滚候选" },
  ],
  traces: [
    {
      id: "tr-101",
      agentId: "ag-coordinator",
      agentName: "主控调度智能体",
      action: "plan.dispatch_tree",
      timestamp: "14:20:02",
      durationMs: 420,
      status: "completed",
      tokensUsed: 6200,
      costUsd: 0.0082,
      summary: "识别告警集群 cn-east-2，下发日志与指标双路排障",
    },
    {
      id: "tr-102",
      agentId: "ag-logs",
      agentName: "日志聚类检索智能体",
      action: "logs.cluster_stacktrace",
      timestamp: "14:20:04",
      durationMs: 860,
      status: "completed",
      tokensUsed: 14800,
      costUsd: 0.0194,
      summary: "命中 92% 同源报错：UpstreamPoolExhausted",
    },
    {
      id: "tr-103",
      agentId: "ag-metrics",
      agentName: "指标异常回放智能体",
      action: "metrics.correlate_p99",
      timestamp: "14:20:06",
      durationMs: 930,
      status: "running",
      tokensUsed: 18400,
      costUsd: 0.0241,
      summary: "正在对照 v2.18.4 发布时间点校验连接池峰值",
    },
    {
      id: "tr-104",
      agentId: "ag-verify",
      agentName: "回滚预案校验智能体",
      action: "rollback.prepare_patch",
      timestamp: "14:20:08",
      durationMs: 145,
      status: "waiting",
      summary: "排队等待上游诊断锁释放",
    },
  ],
};

export interface RawOrchestrationSnapshot {
  pipelineName: string;
  jobCode: string;
  active: boolean;
  nodes: {
    code: string;
    leader?: string;
    label: string;
    duty: string;
    engine: string;
    state: "running" | "completed" | "waiting" | "failed";
    tokens: number;
    budget: number;
    usd: number;
  }[];
  events: {
    seq: string;
    nodeCode: string;
    nodeLabel: string;
    op: string;
    at: string;
    ms: number;
    state: "running" | "completed" | "waiting" | "failed";
  }[];
}

export const RAW_ORCHESTRATION_SNAPSHOT: RawOrchestrationSnapshot = {
  pipelineName: "周度财报多源核验作业",
  jobCode: "fin-8804",
  active: true,
  nodes: [
    {
      code: "lead",
      label: "财务核验主管",
      duty: "任务拆分",
      engine: "nova-planner-2",
      state: "completed",
      tokens: 14200,
      budget: 64000,
      usd: 0.014,
    },
    {
      code: "ledger",
      leader: "lead",
      label: "总账对账智能体",
      duty: "凭证稽核",
      engine: "atlas-reasoner",
      state: "running",
      tokens: 39400,
      budget: 64000,
      usd: 0.032,
    },
    {
      code: "tax",
      leader: "lead",
      label: "税务口径复核员",
      duty: "合规检查",
      engine: "pulse-fast",
      state: "waiting",
      tokens: 7200,
      budget: 32000,
      usd: 0.006,
    },
  ],
  events: [
    {
      seq: "ev-1",
      nodeCode: "lead",
      nodeLabel: "财务核验主管",
      op: "split.fiscal_batch",
      at: "09:05:11",
      ms: 210,
      state: "completed",
    },
    {
      seq: "ev-2",
      nodeCode: "ledger",
      nodeLabel: "总账对账智能体",
      op: "reconcile.entries",
      at: "09:05:13",
      ms: 780,
      state: "running",
    },
  ],
};
