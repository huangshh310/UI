import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentOrgChartLabels } from "./agent-org-chart.types.js";

export const orgStates = {
  root: "relative @container flex w-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 text-card-foreground shadow-sm",
  header: "flex flex-wrap items-center justify-between gap-2",
  cardShell:
    "group relative flex w-full flex-col rounded-[14px] p-[2px] text-left outline-none transition-opacity duration-(--ui-duration-normal) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
  cardNormal: "bg-muted/55 ring-1 ring-border/75 hover:ring-border",
  cardEscalated: "bg-warning/15 ring-1 ring-warning/40 hover:ring-warning/65",
  cardBody:
    "flex items-center gap-2.5 rounded-[12px] bg-card px-2.5 py-2 shadow-xs ring-1 ring-border/60",
  cardFooter: "flex h-7 items-center justify-between gap-2 px-2.5 text-[11px]",
  toolTile:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-card shadow-2xs ring-1 ring-border/70 [&_svg]:size-3",
  waitPill:
    "inline-flex items-center rounded-md bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning",
  dialog:
    "m-0 w-[280px] max-w-full rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none",
  iconBtn:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
} as const;

export const DEFAULT_AGENT_ORG_CHART_LABELS: AgentOrgChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无组织成员",
  waitingCount: (count) => `${count} 项待确认`,
  summary: (people, working, agents) => `${people} 人 · ${working}/${agents} 运行中`,
  escalationAnnounce: (from, to, label) =>
    `${from} 向 ${to} 发起升级请求${label ? `：${label}` : ""}`,
  requestConfirm: (from) => `${from} 请求确认`,
  managesPeople: (count) => `管理 ${count} 位成员`,
  ownsAgents: (count) => `负责 ${count} 个智能体`,
  independent: "独立成员",
  defaultRole: "团队成员",
  defaultModel: "智能体",
  toolsSummary: (names) => `工具：${names}`,
  pendingSummary: (items) => `待确认：${items}`,
  statusWorking: "工作中",
  statusWaiting: "待确认",
  statusIdle: "空闲",
  reportsTo: "汇报给",
  owner: "负责人",
  currentTask: "当前",
  subAgents: (count) => `${count} 个子智能体`,
  toolsTitle: "使用工具",
  reply: "回复",
  approve: "批准",
  closeDetail: "关闭详情",
};
