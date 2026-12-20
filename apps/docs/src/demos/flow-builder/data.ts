import type { FlowStep, FlowTemplate } from "@matt-ui/ui";

export const ONBOARD_STEPS: FlowStep[] = [
  {
    id: "signup",
    kind: "trigger",
    title: "New signup",
    detail: "Signup form",
    icon: "form",
    note: "Someone signs up on the website",
  },
  {
    id: "research",
    kind: "agent",
    title: "Research the company",
    detail: "Claude · web search",
    note: "Reads their site, finds size and industry",
  },
  {
    id: "size",
    kind: "branch",
    title: "Company size",
    detail: "employees > 200",
    note: "Goes on as Enterprise or Self-serve",
    paths: [
      {
        id: "enterprise",
        label: "Enterprise",
        steps: [
          {
            id: "ping",
            kind: "action",
            title: "Tell sales",
            detail: "Slack · #new-accounts",
            icon: "slack",
            note: "Posts the company brief for sales",
          },
          {
            id: "deal",
            kind: "action",
            title: "Create deal",
            detail: "CRM · Inbound pipeline",
            icon: "database",
            note: "Adds a deal with the research attached",
          },
        ],
      },
      {
        id: "self",
        label: "Self-serve",
        steps: [
          {
            id: "welcome",
            kind: "action",
            title: "Send welcome email",
            detail: "Gmail · from Flo",
            icon: "mail",
            note: "A personal welcome, written from the research",
          },
          {
            id: "wait",
            kind: "wait",
            title: "Wait",
            detail: "2 days",
            icon: "wait",
            note: "Gives them time to look around",
          },
          {
            id: "tips",
            kind: "action",
            title: "Send tips email",
            detail: "Gmail · 3 quick wins",
            icon: "mail",
            note: "Three things worth trying first",
          },
        ],
      },
    ],
  },
];

export const ONBOARD_TEMPLATES: FlowTemplate[] = [
  { kind: "agent", title: "Ask an agent", detail: "Reads, sorts, writes" },
  { kind: "action", title: "Send email", detail: "Gmail", icon: "mail" },
  { kind: "action", title: "Post message", detail: "Slack", icon: "slack" },
  { kind: "action", title: "Update record", detail: "Database", icon: "database" },
  { kind: "action", title: "HTTP request", detail: "Any API", icon: "http" },
  { kind: "branch", title: "If / else", detail: "Split into two paths", icon: "branch" },
  { kind: "wait", title: "Wait", detail: "1 hour", icon: "wait" },
];

export const ONBOARD_TRIGGERS: FlowTemplate[] = [
  { kind: "trigger", title: "Webhook", detail: "When a request comes in", icon: "webhook" },
  { kind: "trigger", title: "Schedule", detail: "Every day at 9:00", icon: "schedule" },
  {
    kind: "trigger",
    title: "Form submitted",
    detail: "When someone fills in a form",
    icon: "form",
  },
];

export const LEAD_TRIGGERS: FlowTemplate[] = [
  { kind: "trigger", title: "Webhook 收到事件", detail: "POST /hooks/new-lead", icon: "webhook" },
  { kind: "trigger", title: "定时触发", detail: "每个工作日 9:00", icon: "schedule" },
  { kind: "trigger", title: "表单提交", detail: "官网「联系我们」", icon: "form" },
];

export const LEAD_TEMPLATES: FlowTemplate[] = [
  { kind: "agent", title: "交给智能体", detail: "阅读、分类、撰写" },
  { kind: "action", title: "发送邮件", detail: "Gmail", icon: "mail" },
  {
    kind: "branch",
    title: "If / else",
    detail: "按条件分成两条路径",
    icon: "branch",
    paths: [{ label: "命中" }, { label: "未命中" }],
  },
  { kind: "wait", title: "等待", detail: "1 小时", icon: "wait" },
];
