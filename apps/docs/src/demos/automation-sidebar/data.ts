import type { AutomationSidebarData } from "@matt-ui/motion";

export const AUTOMATION_SIDEBAR_SAMPLE_DATA: AutomationSidebarData = {
  workspace: {
    name: "星流自动化",
    plan: "专业版",
    onSwitch: () => {},
  },
  create: {
    label: "新建工作流",
    onClick: () => {},
  },
  nav: [
    { id: "home", label: "首页", icon: "home" },
    { id: "workflows", label: "工作流", icon: "workflows", meta: 12 },
    { id: "runs", label: "运行记录", icon: "runs", badge: 2, live: true },
    { id: "connections", label: "应用连接", icon: "connections", meta: 9 },
    { id: "templates", label: "模板库", icon: "templates" },
  ],
  flows: {
    label: "置顶工作流",
    onAdd: () => {},
    items: [
      {
        id: "flow-lead-crm",
        label: "线索同步至客户库",
        apps: [
          { id: "mail", label: "企业邮箱", tone: "mail" },
          { id: "crm", label: "客户库", tone: "crm" },
        ],
        runs: ["ok", "ok", "ok", "ok", "failed", "ok", "ok", "running"],
      },
      {
        id: "flow-triage",
        label: "工单邮件智能分拣",
        agent: true,
        runs: ["ok", "ok", "ok", "ok", "ok", "ok", "ok", "running"],
      },
      {
        id: "flow-refund-chat",
        label: "退款事件同步协作群",
        apps: [
          { id: "billing", label: "支付网关", tone: "billing" },
          { id: "chat", label: "协作频道", tone: "chat" },
        ],
        runs: ["ok", "ok", "ok", "skipped", "ok", "ok", "ok", "ok"],
      },
      {
        id: "flow-weekly-docs",
        label: "每周简报归档知识库",
        apps: [
          { id: "docs", label: "知识库", tone: "docs" },
          { id: "calendar", label: "团队日历", tone: "calendar" },
        ],
        runs: ["ok", "skipped", "ok", "ok", "failed", "failed", "ok", "ok"],
      },
      {
        id: "flow-invoice-sync",
        label: "账单发票定时对账",
        apps: [
          { id: "billing", label: "账单中心", tone: "billing" },
          { id: "sheet", label: "数据表格", tone: "sheet" },
        ],
        paused: true,
      },
    ],
  },
  usage: {
    label: "任务运行额度",
    used: 8420,
    limit: 10000,
    detail: "1 月 1 日重置",
    action: {
      label: "升级方案",
      onClick: () => {},
    },
  },
  user: {
    name: "周明远",
    detail: "自动化负责人",
    onSettings: () => {},
  },
};

export const AUTOMATION_SIDEBAR_HIGH_USAGE_DATA: AutomationSidebarData = {
  ...AUTOMATION_SIDEBAR_SAMPLE_DATA,
  workspace: {
    name: "星流企业版",
    plan: "旗舰",
    onSwitch: () => {},
  },
  usage: {
    label: "任务运行额度",
    used: 142800,
    limit: 150000,
    detail: "额度已达 95.2%",
    action: {
      label: "立即扩容",
      onClick: () => {},
    },
  },
};
