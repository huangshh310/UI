/**
 * AgentInbox 示例数据：待确认、运行中与已完成的智能体任务，以及后端原始结构与 adapter。
 */
import type { AgentInboxStatus, AgentInboxTask } from "@matt-ui/ui";
import { Claude, OpenAI } from "@lobehub/icons";

const buildNeedsYouTasks = (): AgentInboxTask[] => [
  {
    id: "migrate",
    title: "迁移用户表",
    description: "在 Postgres 17 上把 users 拆分为 accounts 与 profiles，预演已在预发环境通过。",
    status: "needs-you",
    model: "Opus 5.5",
    modelIcon: <Claude.Color size={14} />,
    elapsed: "等待 6 分钟",
    tools: 14,
    steps: [
      { label: "编写迁移脚本 0042_split_users", time: "4m ago" },
      { label: "预发环境预演——无错误", time: "2m ago" },
      { label: "等待人工确认执行", time: "1m ago" },
    ],
  },
  {
    id: "crm",
    title: "清洗 CRM 联系人",
    description: "已匹配 1,312 条疑似重复记录，合并时触发了 API 限流，需要决定是否重试。",
    status: "needs-you",
    model: "Sonnet 5.5",
    modelIcon: <Claude.Color size={14} />,
    failed: true,
    tools: 6,
    steps: [
      { label: "扫描 4 个分区的重复记录", time: "9m ago" },
      { label: "合并第 380 条时触发限流", time: "3m ago" },
    ],
  },
];

const buildLiveTasks = (mountTime: number): AgentInboxTask[] => [
  {
    id: "review",
    title: "审查 PR #482",
    description: "账单 webhook：正在阅读 diff 和测试运行结果，撰写评审意见",
    status: "running",
    model: "Opus 5.5",
    modelIcon: <Claude.Color size={14} />,
    startedAt: mountTime - 223_000,
    tools: 21,
    steps: [
      { label: "检出分支并运行测试", time: "3m ago" },
      { label: "对比 webhook 签名逻辑", time: "1m ago" },
    ],
  },
  {
    id: "notes",
    title: "生成 v2.4 发布说明",
    description: "把 23 个已合并的 pull request 归类为功能与修复两组",
    status: "running",
    model: "GPT-5",
    modelIcon: <OpenAI size={14} />,
    startedAt: mountTime - 81_000,
    tools: 5,
    steps: [
      { label: "读取合并提交列表", time: "1m ago" },
      { label: "按模块聚类 23 条变更", time: "30s ago" },
    ],
  },
  {
    id: "digest",
    title: "每周指标摘要",
    description: "从数据仓库拉取最新数据并刷新了仪表盘。",
    status: "done",
    model: "Sonnet 5.5",
    modelIcon: <Claude.Color size={14} />,
    elapsed: "4m 12s",
    tools: 9,
  },
];

export const buildInboxTasks = (mountTime: number): AgentInboxTask[] => [
  ...buildNeedsYouTasks(),
  ...buildLiveTasks(mountTime),
];

/** 业务接口返回的原始结构：工单系统里的智能体作业 */
export interface JobRecord {
  job_id: string;
  summary: string;
  state: "awaiting_review" | "in_progress" | "completed" | "errored";
  worker: string;
  duration_label: string;
  tool_calls: number;
}

export const JOB_RECORDS: JobRecord[] = [
  {
    job_id: "J-118",
    summary: "Rotate staging API keys",
    state: "awaiting_review",
    worker: "Ops agent",
    duration_label: "waiting 3m",
    tool_calls: 4,
  },
  {
    job_id: "J-121",
    summary: "Backfill invoice PDFs",
    state: "errored",
    worker: "Billing agent",
    duration_label: "",
    tool_calls: 12,
  },
  {
    job_id: "J-124",
    summary: "Translate help center to German",
    state: "in_progress",
    worker: "Docs agent",
    duration_label: "7m 10s",
    tool_calls: 31,
  },
  {
    job_id: "J-109",
    summary: "Close stale support tickets",
    state: "completed",
    worker: "Support agent",
    duration_label: "2m 48s",
    tool_calls: 8,
  },
];

const JOB_STATUS: Record<JobRecord["state"], AgentInboxStatus> = {
  awaiting_review: "needs-you",
  errored: "needs-you",
  in_progress: "running",
  completed: "done",
};

export const toInboxTasks = (records: JobRecord[]): AgentInboxTask[] =>
  records.map((record) => ({
    id: record.job_id,
    title: record.summary,
    status: JOB_STATUS[record.state],
    agent: record.worker,
    elapsed: record.duration_label || undefined,
    tools: record.tool_calls,
    failed: record.state === "errored",
  }));
