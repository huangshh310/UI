import type { AgentTaskQueueData, TaskQueueAgent, TaskQueueJob } from "@matt-ui/motion";

export const LUMEN_QUEUE_AGENT: TaskQueueAgent = {
  id: "lumen-ops",
  name: "流光助手",
  color: "var(--ui-palette-blue)",
};

export const INITIAL_QUEUE_JOBS: readonly TaskQueueJob[] = [
  {
    id: "job-cancel-sub",
    title: "取消季度订阅并保留归档",
    description: "客户希望在本计费周期结束后停用订阅，保留历史归档数据并发送回执。",
    icon: "credit-card",
    progress: 0.42,
    durationSec: 22,
    toolCount: 3,
  },
  {
    id: "job-check-bill",
    title: "核对重复扣款账单 #4821",
    description: "比对网关回调与财务流水，确认是否存在重复扣款并生成退款凭证。",
    icon: "file",
    durationSec: 35,
    toolCount: 4,
  },
  {
    id: "job-expand-seat",
    title: "处理企业席位扩容申请",
    description: "为华东研发团队新增 25 个并发席位，同步刷新配额并通知管理员。",
    icon: "package",
    durationSec: 48,
    toolCount: 2,
  },
  {
    id: "job-export-audit",
    title: "导出年度合规审计报告",
    description: "汇总近四个季度的权限变更与操作日志，生成带签名的合规归档包。",
    icon: "shield",
    durationSec: 65,
    toolCount: 5,
  },
];

export const REPLENISH_QUEUE_POOL: readonly Omit<TaskQueueJob, "id">[] = [
  {
    title: "回复客户账期变更咨询",
    description: "根据合同约定说明月结切季结的生效时间，并同步更新结算联系人。",
    icon: "message",
    durationSec: 28,
    toolCount: 2,
  },
  {
    title: "补发企业增值税电子发票",
    description: "校验客户税号与开票抬头后重新开具发票，并通过邮件发送下载链接。",
    icon: "mail",
    durationSec: 32,
    toolCount: 3,
  },
  {
    title: "巡检定时回调重试队列",
    description: "核查过去两小时超时失败的回调事件，确认幂等键并安排补偿投递。",
    icon: "terminal",
    durationSec: 40,
    toolCount: 4,
  },
  {
    title: "归档已结单客户权限快照",
    description: "写入只读审计库并清理已过期的临时访问令牌，确保最小权限原则。",
    icon: "database",
    durationSec: 52,
    toolCount: 3,
  },
];

export const AGENT_TASK_QUEUE_STATIC_SAMPLE: AgentTaskQueueData = {
  agent: LUMEN_QUEUE_AGENT,
  jobs: INITIAL_QUEUE_JOBS,
  completedToday: 11,
};

export const AGENT_TASK_QUEUE_SINGLE_SAMPLE: AgentTaskQueueData = {
  agent: {
    id: "ledger-watch",
    name: "账务巡检助手",
    color: "var(--ui-palette-teal)",
  },
  jobs: [
    {
      id: "job-solo",
      title: "核对重复扣款账单 #4821",
      description: "比对网关回调与财务流水，确认是否存在重复扣款并生成退款凭证。",
      icon: "file",
      progress: 0.72,
      durationSec: 19,
      toolCount: 3,
    },
  ],
  completedToday: 6,
};
