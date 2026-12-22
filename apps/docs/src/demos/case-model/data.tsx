/**
 * CaseModel 示例数据：保险理赔案件、售后退款案件与工单系统原始响应。
 */
import type { CaseModelItem, CaseTask } from "@matt-ui/ui";
import { Wallet } from "lucide-react";

const stages = [
  { id: "intake", label: "受理" },
  { id: "assess", label: "定损" },
  { id: "settle", label: "理赔" },
];
const form = { id: "form", label: "理赔申请" };
const read: CaseTask = {
  id: "read",
  stage: "intake",
  label: "读取申请",
  by: "受理助手",
  kind: "agent",
  entry: ["form"],
};
const policy: CaseTask = {
  id: "check",
  stage: "intake",
  label: "核对承保范围",
  by: "保单助手",
  kind: "agent",
  color: "var(--ui-palette-purple)",
  entry: ["read", "policy"],
};
const covered = { id: "covered", stage: "intake", label: "确认承保", entry: ["check"] };
const assess: CaseTask = {
  id: "inspect",
  stage: "assess",
  label: "评估损失",
  by: "视觉助手",
  kind: "agent",
  entry: ["covered", "photos"],
  color: "var(--ui-success)",
};
const price: CaseTask = {
  id: "price",
  stage: "assess",
  label: "核算维修费",
  by: "估价助手",
  kind: "agent",
  entry: ["inspect"],
  color: "var(--ui-destructive)",
};
const adjuster =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces";
const visit: CaseTask = {
  id: "visit",
  stage: "assess",
  label: "现场查勘",
  by: "查勘员 · 周明",
  kind: "person",
  photo: adjuster,
  entry: ["price"],
  optional: true,
};
const approve: CaseTask = {
  id: "approve",
  stage: "settle",
  label: "批准赔付",
  by: "林悦",
  kind: "person",
  photo:
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces",
  entry: ["price", "visit"],
  takes: 3200,
};
const pay: CaseTask = {
  id: "pay",
  stage: "settle",
  label: "赔付 ¥2,480",
  kind: "tool",
  by: "支付服务",
  logo: <Wallet size={20} className="text-palette-purple" />,
  entry: ["approve"],
};
const settled = { id: "settled", stage: "settle", label: "理赔结案", entry: ["pay"] };
export const CLAIM_CASES: CaseModelItem[] = [
  {
    id: "water",
    name: "理赔 #4821",
    detail: "室内漏水",
    stages,
    items: [form, { id: "policy", label: "保险单" }, { id: "photos", label: "现场照片", at: 5300 }],
    tasks: [read, policy, assess, price, visit, approve, pay],
    milestones: [covered, settled],
  },
  {
    id: "roof",
    name: "理赔 #4822",
    detail: "屋顶受损",
    stages,
    items: [
      form,
      { id: "photos", label: "屋顶照片", at: 3200 },
      { id: "quote", label: "维修报价", at: 7800 },
    ],
    tasks: [
      read,
      { ...policy, entry: ["read"] },
      { ...assess, label: "评估屋顶" },
      { ...price, label: "复核报价", entry: ["inspect", "quote"] },
      { ...approve, by: "周明", photo: adjuster, entry: ["price"] },
      { ...pay, label: "赔付 ¥6,150" },
    ],
    milestones: [covered, settled],
  },
  {
    id: "bike",
    name: "理赔 #4819",
    detail: "自行车失窃",
    stages,
    items: [
      form,
      { id: "receipt", label: "购车发票" },
      { id: "report", label: "报案回执", at: 4600 },
    ],
    tasks: [
      { ...read, entry: ["form", "receipt"] },
      { ...policy, label: "风险筛查", by: "风控助手", entry: ["read"] },
      { ...assess, label: "核实报案回执", by: "核验助手", entry: ["check", "report"] },
      { ...price, label: "估算车价" },
      { ...pay, label: "赔付 ¥1,290", entry: ["price"] },
    ],
    milestones: [settled],
  },
];

export const REFUND_CASE: CaseModelItem = {
  id: "refund-318",
  name: "售后 #318",
  detail: "重复扣款",
  stages: [
    { id: "check", label: "审核" },
    { id: "pay", label: "处理" },
  ],
  items: [{ id: "receipt", label: "支付凭证" }],
  tasks: [
    {
      id: "confirm",
      stage: "check",
      label: "确认退款",
      by: "客服主管",
      kind: "person",
      entry: ["receipt"],
    },
    {
      id: "return",
      stage: "pay",
      label: "原路退回 ¥320",
      by: "支付服务",
      kind: "tool",
      takes: 1200,
      entry: ["confirm"],
    },
  ],
  milestones: [{ id: "end", stage: "pay", label: "退款完成", entry: ["return"] }],
};

/** 后端原始响应：工单系统的流程定义，字段命名由业务接口决定 */
export interface TicketFlowResponse {
  ticket: { no: string; subject: string };
  phases: { code: string; title: string }[];
  steps: {
    code: string;
    phase: string;
    title: string;
    owner: string;
    ownerType: "bot" | "human" | "system";
    after: string[];
    durationMs?: number;
  }[];
}

export const TICKET_FLOW_RESPONSE: TicketFlowResponse = {
  ticket: { no: "INC-2041", subject: "Checkout latency" },
  phases: [
    { code: "triage", title: "Triage" },
    { code: "fix", title: "Mitigate" },
  ],
  steps: [
    {
      code: "classify",
      phase: "triage",
      title: "Classify alert",
      owner: "Ops bot",
      ownerType: "bot",
      after: [],
      durationMs: 1400,
    },
    {
      code: "page",
      phase: "triage",
      title: "Page on-call",
      owner: "PagerDuty",
      ownerType: "system",
      after: ["classify"],
      durationMs: 900,
    },
    {
      code: "rollback",
      phase: "fix",
      title: "Approve rollback",
      owner: "On-call SRE",
      ownerType: "human",
      after: ["page"],
    },
    {
      code: "deploy",
      phase: "fix",
      title: "Deploy previous build",
      owner: "CI",
      ownerType: "system",
      after: ["rollback"],
      durationMs: 2200,
    },
  ],
};

const OWNER_KIND = { bot: "agent", human: "person", system: "tool" } as const;

export const toCaseModelItems = (res: TicketFlowResponse): CaseModelItem[] => [
  {
    id: res.ticket.no,
    name: res.ticket.no,
    detail: res.ticket.subject,
    stages: res.phases.map((phase) => ({ id: phase.code, label: phase.title })),
    tasks: res.steps.map((step) => ({
      id: step.code,
      stage: step.phase,
      label: step.title,
      by: step.owner,
      kind: OWNER_KIND[step.ownerType],
      entry: step.after,
      takes: step.durationMs,
    })),
    milestones: [{ id: "resolved", stage: "fix", label: "Mitigated", entry: ["deploy"] }],
  },
];
