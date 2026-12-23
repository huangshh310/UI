/**
 * AgentExecutionsScreen 展示站示例共用数据。
 */
import type { AgentExecutionsScreenData } from "@matt-ui/screens";

export { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENT_EXECUTIONS_SAMPLE_DATA: AgentExecutionsScreenData = {
  title: "多智能体共享时间轴瀑布流运行台",
  subtitle: "同一时间轴观测团队全部运行耗时、子阶段分布与待审批阻断点",
  timeWindowLabel: "14:00:00 - 14:00:45 · 45s 共享窗口",
  totalTimelineMs: 45000,
  runs: [
    {
      id: "exec-401",
      title: "检索分片健康巡检与基线采样",
      agentName: "检索优化智能体",
      agentRole: "索引编排",
      workflowName: "v2.18 发版护航",
      status: "succeeded",
      startedAtLabel: "14:00:00",
      startOffsetMs: 0,
      durationMs: 14500,
      tokensUsed: 9420,
      costUsd: 0.0286,
      contextSummary: "18 个检索分片读延迟均值 42ms，无热点倾斜，已生成基线对比报告。",
      inputSnapshot: '{ "cluster": "cn-east-search", "shards": 18, "windowSec": 300 }',
      outputSnapshot: '{ "p99Ms": 74, "errorRate": 0.0002, "baselinePassed": true }',
      stages: [
        {
          id: "st-401-1",
          label: "规划采样范围",
          kind: "plan",
          offsetMs: 0,
          durationMs: 2100,
          status: "succeeded",
        },
        {
          id: "st-401-2",
          label: "拉取分片指标",
          kind: "tool",
          offsetMs: 2100,
          durationMs: 7400,
          status: "succeeded",
        },
        {
          id: "st-401-3",
          label: "基线核验汇总",
          kind: "verify",
          offsetMs: 9500,
          durationMs: 5000,
          status: "succeeded",
        },
      ],
    },
    {
      id: "exec-402",
      title: "生产网关灰度权重由 5% 升至 25%",
      agentName: "发布护航智能体",
      agentRole: "变更控制",
      workflowName: "v2.18 发版护航",
      status: "awaiting_approval",
      startedAtLabel: "14:00:08",
      startOffsetMs: 8000,
      durationMs: 22500,
      tokensUsed: 14860,
      costUsd: 0.0512,
      followed: true,
      contextSummary: "灰度前置观测已全部通过，当前卡在生产路由权重写入的人工审批节点。",
      inputSnapshot: '{ "gateway": "api-gateway-main", "canaryWeight": 25 }',
      pendingApproval: {
        id: "apr-402",
        title: "批准调整生产订单网关流量配比",
        summary: "将 canary 权重调至 25%，若连续 2 分钟 5xx 错误率高于 0.5% 将自动回滚。",
        riskLevel: "high",
        commandPreview: "gateway.routing.setWeight({ stable: 75, canary: 25 })",
      },
      stages: [
        {
          id: "st-402-1",
          label: "生成路由变更单",
          kind: "model",
          offsetMs: 0,
          durationMs: 5200,
          status: "succeeded",
        },
        {
          id: "st-402-2",
          label: "预演路由配置",
          kind: "tool",
          offsetMs: 5200,
          durationMs: 4800,
          status: "succeeded",
        },
        {
          id: "st-402-3",
          label: "等待人工审批",
          kind: "approval",
          offsetMs: 10000,
          durationMs: 12500,
          status: "awaiting_approval",
        },
      ],
    },
    {
      id: "exec-403",
      title: "华南备用区回滚镜像预热校验",
      agentName: "回归质检智能体",
      agentRole: "灾备演练",
      workflowName: "跨区容灾演练",
      status: "failed",
      startedAtLabel: "14:00:14",
      startOffsetMs: 14000,
      durationMs: 13200,
      tokensUsed: 7180,
      costUsd: 0.0219,
      contextSummary: "拉取备用区镜像摘要时出现上游仓库响应超时，建议重试或切换主区同步。",
      inputSnapshot: '{ "region": "cn-south-dr", "imageTag": "v2.17.6" }',
      errorMessage: "registry.pullManifest timeout after 10000ms (HTTP 504)",
      stages: [
        {
          id: "st-403-1",
          label: "校验镜像清单",
          kind: "tool",
          offsetMs: 0,
          durationMs: 10200,
          status: "failed",
        },
        {
          id: "st-403-2",
          label: "生成失败诊断",
          kind: "model",
          offsetMs: 10200,
          durationMs: 3000,
          status: "failed",
        },
      ],
    },
    {
      id: "exec-404",
      title: "发布通告多渠道草稿实时编译",
      agentName: "发布文档智能体",
      agentRole: "技术写作",
      workflowName: "v2.18 发版护航",
      status: "running",
      startedAtLabel: "14:00:22",
      startOffsetMs: 22000,
      durationMs: 18500,
      tokensUsed: 11240,
      costUsd: 0.0345,
      contextSummary: "正在基于已核验的变更集与回滚指令编译客户门户与值班通告双版本草稿。",
      stages: [
        {
          id: "st-404-1",
          label: "提取提交差异",
          kind: "tool",
          offsetMs: 0,
          durationMs: 4500,
          status: "succeeded",
        },
        {
          id: "st-404-2",
          label: "起草双版本通告",
          kind: "model",
          offsetMs: 4500,
          durationMs: 14000,
          status: "running",
        },
      ],
    },
    {
      id: "exec-405",
      title: "租户审计日志脱敏规则回放",
      agentName: "安全审计智能体",
      agentRole: "权限合规",
      workflowName: "每日合规门禁",
      status: "queued",
      startedAtLabel: "14:00:38",
      startOffsetMs: 38000,
      durationMs: 6000,
      contextSummary: "排队等待前置网关放量运行完成后执行日志字段脱敏回放。",
      stages: [
        {
          id: "st-405-1",
          label: "等待执行槽位",
          kind: "plan",
          offsetMs: 0,
          durationMs: 6000,
          status: "queued",
        },
      ],
    },
  ],
};

export interface RawPipelineRunFeed {
  streamName: string;
  window: string;
  records: {
    execId: string;
    name: string;
    owner: string;
    status: "running" | "succeeded" | "awaiting_approval" | "failed";
    clock: string;
    offsetMs: number;
    durationMs: number;
    note: string;
  }[];
}

export const RAW_PIPELINE_RUN_FEED: RawPipelineRunFeed = {
  streamName: "夜间自动化巡检运行流",
  window: "02:00 - 02:02",
  records: [
    {
      execId: "night-1",
      name: "账单异常波动检测",
      owner: "成本治理智能体",
      status: "succeeded",
      clock: "02:00:00",
      offsetMs: 0,
      durationMs: 8400,
      note: "已扫描 12 个业务线当日算力消耗，未发现超预算突刺。",
    },
    {
      execId: "night-2",
      name: "非生产环境闲置实例缩容审批",
      owner: "算力调度智能体",
      status: "awaiting_approval",
      clock: "02:00:06",
      offsetMs: 6000,
      durationMs: 11200,
      note: "识别出 6 台连续 72 小时无流量的测试节点，等待审批后自动回收。",
    },
  ],
};
