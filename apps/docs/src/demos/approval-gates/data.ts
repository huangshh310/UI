import type { ApprovalGate } from "@matt-ui/ui";

export const PRICING_RELEASE_GATES: ApprovalGate[] = [
  {
    id: "mail",
    agent: "增长智能体",
    kind: "message",
    action: "给 1,284 位试用用户发邮件",
    reason: "面向团队之外的客户发送",
    status: "open",
    at: "刚刚",
    input:
      "Subject: 新套餐，价格不变\n你好，周一我们会调整套餐。作为试用用户，你仍可按今天的价格使用一年。",
    context: ["读取试用用户名单", "生成邮件草稿", "核对退订链接"],
    holds: ["安排发送"],
  },
  {
    id: "price",
    agent: "Coder",
    kind: "file",
    action: "修改 pricing.ts 中的价格",
    reason: "周一起改变客户实际支付金额",
    status: "open",
    at: "1 分钟前",
    diff: [
      {
        file: "src/billing/pricing.ts",
        lines: [
          { type: "ctx", text: "export const plans = {" },
          { type: "del", text: '  pro: { seat: 8, currency: "usd" },' },
          { type: "add", text: '  pro: { seat: 10, currency: "usd" },' },
          { type: "del", text: '  team: { seat: 12, currency: "usd" },' },
          { type: "add", text: '  team: { seat: 15, currency: "usd", minSeats: 3 },' },
          { type: "ctx", text: "};" },
        ],
      },
    ],
    holds: ["部署到生产", "发布到 #launch"],
  },
  {
    id: "agent",
    agent: "研究员",
    kind: "agent",
    action: "启动浏览器智能体",
    reason: "它会自行注册竞品试用",
    status: "open",
    at: "30 秒前",
    input: "用新邮箱注册 Linear、Notion 与 Figma 的免费试用，并记录每个结账页要求的信息。",
    holds: ["比较结账流程"],
  },
  {
    id: "migrate",
    agent: "Coder",
    kind: "tool",
    action: "运行数据库迁移",
    reason: "会修改生产库结构",
    status: "approved",
    at: "6 分钟前",
  },
];

export const CANARY_RELEASE_GATES: ApprovalGate[] = [
  {
    id: "deploy",
    agent: "发布智能体",
    kind: "tool",
    action: "部署 api-gateway 2.14.0",
    reason: "会影响生产流量",
    status: "open",
    at: "刚刚",
    input: "kubectl set image deploy/api-gateway api-gateway=registry/api-gateway:2.14.0 -n prod",
    holds: ["切换 10% 流量"],
  },
  {
    id: "notes",
    agent: "文档智能体",
    kind: "file",
    action: "更新变更日志",
    reason: "补充本次发布说明",
    status: "rejected",
    at: "4 分钟前",
    note: "等发布完成后再写",
  },
];

export interface WorkflowGateTicket {
  ticketId: string;
  actor: string;
  channel: ApprovalGate["kind"];
  commandSummary: string;
  riskNote: string;
  state: ApprovalGate["status"];
  timestamp: string;
  payload?: string;
  blockedSteps?: string[];
}

export const RAW_WORKFLOW_TICKETS: WorkflowGateTicket[] = [
  {
    ticketId: "gt-401",
    actor: "Infra Agent",
    channel: "tool",
    commandSummary: "Rotate production JWT signing key",
    riskNote: "Active sessions require dual-key grace window",
    state: "open",
    timestamp: "Just now",
    payload: "kms rotate --alias prod/jwt-signer --grace-window 24h",
    blockedSteps: ["Reload edge workers"],
  },
  {
    ticketId: "gt-400",
    actor: "Infra Agent",
    channel: "tool",
    commandSummary: "Snapshot primary PostgreSQL cluster",
    riskNote: "Pre-rotation recovery point",
    state: "approved",
    timestamp: "3m ago",
  },
];

export const adaptWorkflowTickets = (tickets: readonly WorkflowGateTicket[]): ApprovalGate[] =>
  tickets.map((ticket) => ({
    id: ticket.ticketId,
    agent: ticket.actor,
    kind: ticket.channel,
    action: ticket.commandSummary,
    reason: ticket.riskNote,
    status: ticket.state,
    at: ticket.timestamp,
    input: ticket.payload,
    holds: ticket.blockedSteps,
  }));
