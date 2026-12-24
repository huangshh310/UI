import type { AgentOpsHourBucket, AgentOpsSidebarData } from "@matt-ui/motion";

const HOUR_RUN_COUNTS = [
  2, 1, 1, 2, 1, 3, 6, 9, 13, 17, 15, 11, 14, 18, 17, 15, 13, 11, 9, 8, 6, 5, 4, 11,
] as const;

export const AGENT_OPS_SAMPLE_BUCKETS: readonly AgentOpsHourBucket[] = HOUR_RUN_COUNTS.map(
  (runs, hour) => ({
    hour,
    runs,
    hasRetry: hour === 9,
    isCurrent: hour === 23,
  }),
);

export const AGENT_OPS_SAMPLE_DATA: AgentOpsSidebarData = {
  workspace: { name: "星枢工作台" },
  navItems: [
    { id: "find", label: "查找智能体", icon: "search", shortcut: "/", selectable: false },
    { id: "agents", label: "智能体目录", icon: "agents", count: 8 },
    { id: "runs", label: "运行记录", icon: "runs" },
    { id: "approvals", label: "人工审批", icon: "approvals", count: 2, badge: true },
    { id: "schedules", label: "定时调度", icon: "schedules", count: 5 },
  ],
  pinnedAgents: [
    {
      id: "lead-qualifier",
      name: "线索分级助手",
      enabled: true,
      busy: true,
      runsCount: 221,
      markTone: "blue",
      markPattern: [0, 2, 4, 6, 7, 8],
      tools: [
        { id: "mail", label: "邮件网关", tone: "mail" },
        { id: "crm", label: "客户档案", tone: "crm" },
        { id: "chat", label: "协作频道", tone: "chat" },
      ],
    },
    {
      id: "invoice-logger",
      name: "账单归档助手",
      enabled: false,
      busy: false,
      runsCount: 41,
      markTone: "teal",
      markPattern: [3, 4, 5, 6, 7, 8],
      tools: [
        { id: "billing", label: "支付账单", tone: "billing" },
        { id: "docs", label: "知识文档", tone: "docs" },
      ],
    },
  ],
  activity: {
    title: "过去 24 小时",
    healthLabel: "运行正常",
    healthTone: "ok",
    totalRuns: 232,
    retryCount: 1,
    buckets: AGENT_OPS_SAMPLE_BUCKETS,
  },
  user: {
    name: "林澈",
    role: "运维负责人",
  },
};

export const AGENT_OPS_CLASSIC_DATA: AgentOpsSidebarData = {
  ...AGENT_OPS_SAMPLE_DATA,
  workspace: { name: "云帆运维台" },
  pinnedAgents: [
    ...AGENT_OPS_SAMPLE_DATA.pinnedAgents,
    {
      id: "release-guard",
      name: "发布巡检助手",
      enabled: true,
      busy: true,
      runsCount: 96,
      markTone: "purple",
      markPattern: [0, 1, 3, 4, 7, 8],
      tools: [
        { id: "code", label: "代码仓库", tone: "code" },
        { id: "webhook", label: "事件回调", tone: "webhook" },
        { id: "db", label: "指标库", tone: "db" },
        { id: "chat", label: "值班群组", tone: "chat" },
        { id: "mail", label: "邮件通知", tone: "mail" },
        { id: "docs", label: "发布文档", tone: "docs" },
      ],
    },
  ],
  activity: {
    title: "过去 24 小时",
    healthLabel: "偶发波动",
    healthTone: "warn",
    totalRuns: 318,
    retryCount: 3,
    buckets: HOUR_RUN_COUNTS.map((runs, hour) => ({
      hour,
      runs: runs + 3,
      hasRetry: hour === 9 || hour === 14 || hour === 19,
      isCurrent: hour === 23,
    })),
  },
  user: {
    name: "周宁",
    role: "平台架构师",
  },
};
