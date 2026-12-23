/**
 * AgentRunScreen 展示站示例共用数据。
 */
import type { AgentRunData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_RUN_SHELL_DATA = {
  ...APP_SHELL_SAMPLE_DATA,
  workspaceTabs: [{ id: "tab-approval", title: "待处理审批 (1)" }],
};

export const AGENT_RUN_SAMPLE_DATA: AgentRunData = {
  runId: "run_48b7c1",
  title: "v2.14.0 生产灰度放量与发布通告准备",
  goal: "自动核验版本变更集、回放灰度流量、等待人工审批后输出值班发布通告。",
  runStatus: "awaiting_approval",
  metrics: {
    elapsedLabel: "01:24",
    tokenCount: 19640,
    toolCallCount: 3,
  },
  planSteps: [
    {
      id: "step-diff",
      title: "采集本次发版变更集与配置差异",
      status: "completed",
      summary: "核对 18 个代码提交与 3 项限流配置改动",
      durationLabel: "9.4s",
    },
    {
      id: "step-canary",
      title: "执行 5% 灰度流量健康度巡检",
      status: "completed",
      summary: "错误率 0.04%，P99 延迟 74ms，符合基线阈值",
      durationLabel: "18.2s",
    },
    {
      id: "step-approval",
      title: "申请扩大灰度权重至 20% 的人工审批",
      status: "waiting_approval",
      summary: "涉及核心订单入口路由变更，需值班负责人显式批准",
    },
    {
      id: "step-publish",
      title: "固化发布通告并通知值班群组",
      status: "pending",
      summary: "审批通过且草稿采纳后自动归档至发版日志",
    },
  ],
  toolCalls: [
    {
      id: "tool-diff",
      name: "release.inspect_diff",
      status: "success",
      summary: "汇总 v2.14.0 相比上一版本的模块改动",
      durationLabel: "1.6s",
      input: { baseTag: "v2.13.4", targetTag: "v2.14.0", includeEnvConfig: true },
      output: {
        changedServices: ["search-api", "order-gateway"],
        configPatches: 3,
        blockingIssues: 0,
      },
    },
    {
      id: "tool-canary",
      name: "telemetry.check_canary_slo",
      status: "success",
      summary: "比对 5% 灰度集群与基线集群关键 SLO",
      durationLabel: "2.3s",
      input: { cluster: "cn-east-prod", windowMinutes: 15, canaryPercent: 5 },
      output: { errorRatePct: 0.04, p99LatencyMs: 74, baselineP99Ms: 79, passed: true },
    },
    {
      id: "tool-rollback-dryrun",
      name: "deploy.verify_rollback_image",
      status: "error",
      summary: "预检查备份区域回滚镜像可用性",
      durationLabel: "4.1s",
      input: { region: "cn-south-backup", tag: "v2.13.4" },
      errorMessage: "备用区仓库同步延迟 2 分钟，已切换主区镜像校验通过。",
    },
  ],
  approvals: [
    {
      id: "apr-weight-20",
      title: "批准将生产网关灰度比例从 5% 提升至 20%",
      description:
        "该操作将调整订单与检索入口的流量分配权重。如监测到 5xx 错误率高于 0.5%，系统将自动回切。",
      risk: "high",
      status: "pending",
      targetPreview:
        "gateway.routing.setWeight({ stable: 80, canary: 20, autoRollbackErrorPct: 0.5 })",
      referenceHref: "https://docs.nova.example/release-canary-sop",
    },
  ],
  draft: {
    id: "draft-release-note",
    title: "v2.14.0 值班发布通告草稿",
    formatLabel: "Markdown",
    versionLabel: "v2",
    highlights: ["已核对 SLO 基线", "附一键回滚指令"],
    content:
      "【发布窗口】今日 15:00 - 15:40 推进 v2.14.0 生产灰度放量至 20%。\n\n【核心变更】1) 检索重排引入批量特征查询，P99 延迟较基线降低 5ms；2) 网关限流器支持按租户配额动态热更新。\n\n【应急回滚】若核心接口错误率连续 2 分钟超过 0.5%，请立即执行回滚预案将权重恢复至 stable=100%。",
  },
};

export interface RawAgentJobDetail {
  jobId: string;
  headline: string;
  phase: "running" | "completed";
  tokens: number;
  steps: { id: string; label: string; ok: boolean }[];
  deliverableTitle: string;
  deliverableBody: string;
}

export const RAW_AGENT_JOB_DETAIL: RawAgentJobDetail = {
  jobId: "job_710e",
  headline: "月度账单异常巡检运行",
  phase: "completed",
  tokens: 8420,
  steps: [
    { id: "j-1", label: "拉取账单明细与配额上限", ok: true },
    { id: "j-2", label: "识别突发流量来源并生成建议", ok: true },
  ],
  deliverableTitle: "账单异常说明草稿",
  deliverableBody:
    "检测到测试环境定时任务未配置并发上限，导致对象存储请求量环比增加 38%。建议为非生产环境开启每日配额熔断。",
};
