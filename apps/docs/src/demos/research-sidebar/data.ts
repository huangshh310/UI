import type { ResearchSidebarData } from "@matt-ui/motion";

export const RESEARCH_SIDEBAR_SAMPLE_DATA: ResearchSidebarData = {
  brand: { name: "深研工作台" },
  primary: { label: "新建研究简报", shortcut: "⌘N" },
  nav: [
    { id: "sources", label: "资料源", icon: "sources", meta: 126 },
    {
      id: "projects",
      label: "研究课题",
      icon: "projects",
      action: { label: "新建课题", onClick: () => {} },
    },
    { id: "alerts", label: "订阅追踪", icon: "alerts", badge: 2 },
  ],
  notebook: {
    title: "城市出行专题",
    defaultOpen: true,
    items: [
      { id: "nb-notes", label: "访谈纪要", icon: "notes", meta: 12 },
      { id: "nb-board", label: "证据看板", icon: "board", meta: 27 },
      { id: "nb-survey", label: "问卷结果", icon: "survey", meta: 4 },
      { id: "nb-ask", label: "向本课题提问", agent: true, shortcut: "⌘J" },
    ],
  },
  history: {
    label: "最近研究",
    onShowAll: () => {},
    items: [
      { id: "hist-bike", label: "慢行车道与街区商业活力", meta: "8分钟" },
      { id: "hist-charge", label: "拥堵费试点首年评估", meta: "2小时" },
      { id: "hist-bus", label: "夜间公交接驳需求调研", meta: "1天" },
      { id: "hist-park", label: "停车费率与商圈客流关系", meta: "3天" },
      { id: "hist-school", label: "通学街道安全试点复盘", meta: "1周" },
    ],
  },
  sources: {
    count: 126,
    onClick: () => {},
    apps: [
      { id: "src-kb", label: "内部知识库", tone: "brand" },
      { id: "src-papers", label: "学术论文库", tone: "papers" },
      { id: "src-web", label: "网页摘录", tone: "web" },
    ],
  },
  model: { name: "Scout 2", onClick: () => {} },
  user: { name: "林诺拉", detail: "政策研究室", onClick: () => {} },
};
