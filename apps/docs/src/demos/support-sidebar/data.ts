import type { SupportSidebarData } from "@matt-ui/motion";

export const SUPPORT_SIDEBAR_SAMPLE_DATA: SupportSidebarData = {
  workspace: { name: "星客服工作台" },
  nav: [
    { id: "inbox", label: "收件箱", icon: "inbox", badge: 12 },
    { id: "mine", label: "指派给我", icon: "user", meta: 5 },
    { id: "mentions", label: "提及我的", icon: "mentions", dot: true },
    { id: "drafts", label: "智能体草稿", agent: true, busy: true, meta: 6 },
  ],
  groups: [
    {
      id: "views",
      label: "会话视图",
      defaultOpen: true,
      items: [
        {
          id: "all-conversations",
          label: "全部会话",
          icon: "chat",
          defaultOpen: true,
          children: [
            { id: "view-open", label: "待处理", icon: "open", meta: 24 },
            { id: "view-snoozed", label: "已延后", icon: "snoozed", meta: 8 },
            { id: "view-waiting", label: "等待客户回复", icon: "waiting", meta: 5 },
          ],
        },
      ],
    },
    {
      id: "channels",
      label: "接入渠道",
      defaultOpen: true,
      items: [
        { id: "ch-email", label: "企业邮箱", tile: "mail", dot: true },
        { id: "ch-chat", label: "协作频道", tile: "chat", meta: 3 },
        { id: "ch-crm", label: "工单中心", tile: "crm", meta: 7 },
      ],
    },
    {
      id: "team",
      label: "在线团队",
      defaultOpen: true,
      items: [
        { id: "tm-1", label: "林知夏", person: { presence: "online" }, meta: 4 },
        { id: "tm-2", label: "顾言", person: { presence: "away" }, meta: 2 },
        { id: "tm-3", label: "苏晚", person: { presence: "offline" } },
      ],
    },
  ],
  sla: {
    label: "首次响应",
    value: "中位 4 分钟",
    onTime: 41,
    atRisk: 3,
    breached: 1,
    onClick: () => {},
  },
  user: {
    name: "宋清禾",
    detail: "客服主管",
    onSettings: () => {},
  },
};
