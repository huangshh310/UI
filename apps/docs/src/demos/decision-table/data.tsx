/* oxlint-disable unicorn/no-thenable -- DMN 规则的公开字段名固定为 then */
import type {
  DecisionAgent,
  DecisionInput,
  DecisionOutput,
  DecisionRequest,
  DecisionRule,
  DecisionTableData,
} from "@matt-ui/ui";
import {
  GmailLogo,
  IntercomLogo,
  LinearLogo,
  SlackLogo,
  StripeLogo,
} from "@/demos/agent-mailroom/logos";

const icons = {
  refunds: <SlackLogo />,
  refund: <StripeLogo />,
  reply: <GmailLogo />,
  ticket: <LinearLogo />,
};

export const REFUND_INPUTS: DecisionInput[] = [
  { id: "amount", label: "Amount", type: "number", format: (value) => `$${value}`, width: 1 },
  { id: "tier", label: "Tier", type: "string", width: 1.35 },
  { id: "reason", label: "Reason", type: "string", width: 1.35 },
  { id: "days", label: "Days", type: "number", format: (value) => `${value} days`, width: 0.8 },
];

export const REFUND_OUTPUTS: DecisionOutput[] = [
  { id: "decision", label: "Decision", width: 1 },
  { id: "next", label: "Next step", width: 1.15 },
];

export const REFUND_RULES: DecisionRule[] = [
  {
    id: "large",
    when: { amount: "> 500" },
    then: {
      decision: { text: "Review", tone: "warn" },
      next: { text: "#refunds", logo: icons.refunds },
    },
    note: "Large refunds need a manager",
  },
  {
    id: "small-recent",
    when: { amount: "<= 50", days: "<= 30" },
    then: {
      decision: { text: "Approve", tone: "ok" },
      next: { text: "Refund", logo: icons.refund },
    },
    note: "Small and recent",
  },
  {
    id: "loyal",
    when: { amount: "[50..500]", tier: '"Gold", "Platinum"', days: "<= 60" },
    then: {
      decision: { text: "Approve", tone: "ok" },
      next: { text: "Refund", logo: icons.refund },
    },
    note: "Loyal customers",
  },
  {
    id: "damaged",
    when: { reason: '"Damaged", "Lost"', days: "<= 30" },
    then: {
      decision: { text: "Approve", tone: "ok" },
      next: { text: "Refund", logo: icons.refund },
    },
    note: "Ask for a photo if damaged",
  },
  {
    id: "changed-mind",
    when: { reason: '"Changed mind"', days: "> 14" },
    then: {
      decision: { text: "Reject", tone: "bad" },
      next: { text: "Reply", logo: icons.reply },
    },
    note: "Outside the 14-day window",
  },
  {
    id: "late",
    when: { days: "> 60" },
    then: {
      decision: { text: "Reject", tone: "bad" },
      next: { text: "Reply", logo: icons.reply },
    },
    note: "Too late for a refund",
  },
  {
    id: "fallback",
    when: {},
    then: {
      decision: { text: "Review", tone: "warn" },
      next: { text: "Ticket", logo: icons.ticket },
    },
    note: "Anything else",
  },
];

export const REFUND_REQUESTS: DecisionRequest[] = [
  {
    id: "lena",
    name: "Lena Hoffmann",
    photo: "/demos/comments-panel/lena.jpg",
    source: "Intercom",
    sourceLogo: <IntercomLogo />,
    detail: "Order #4821",
    values: { amount: 240, tier: "Gold", reason: "Damaged", days: 12 },
  },
  {
    id: "noah",
    name: "Noah Bennett",
    photo: "/demos/comments-panel/noah.jpg",
    source: "Gmail",
    sourceLogo: <GmailLogo />,
    detail: "Order #4790",
    values: { amount: 820, tier: "Silver", reason: "Lost", days: 5 },
  },
  {
    id: "sofia",
    name: "Sofia Marín",
    photo: "/demos/comments-panel/sofia.jpg",
    source: "Intercom",
    sourceLogo: <IntercomLogo />,
    detail: "Order #4655",
    values: { amount: 120, tier: "Basic", reason: "Changed mind", days: 20 },
  },
  {
    id: "theo",
    name: "Theo Laurent",
    photo: "/demos/comments-panel/theo.jpg",
    source: "Slack",
    sourceLogo: <SlackLogo />,
    detail: "Order #4702",
    values: { amount: 300, tier: "Silver", reason: "Wrong size", days: 9 },
  },
];

export const REFUND_AGENT: DecisionAgent = { id: "refund-agent", name: "Refund agent" };

export interface PolicyApiResponse {
  revision: string;
  fields: { key: string; title: string; kind: "number" | "string" }[];
  rows: {
    ruleId: string;
    predicates: Record<string, string>;
    verdict: string;
    severity: "ok" | "warn" | "bad";
    memo?: string;
  }[];
  subject: {
    caseId: string;
    applicant: string;
    channel: string;
    metrics: Record<string, number | string>;
  };
}

export const POLICY_API_RESPONSE: PolicyApiResponse = {
  revision: "v4.2",
  fields: [
    { key: "score", title: "风险分", kind: "number" },
    { key: "region", title: "地区", kind: "string" },
  ],
  rows: [
    {
      ruleId: "block-high",
      predicates: { score: ">= 80" },
      verdict: "自动拦截",
      severity: "bad",
      memo: "高危风险分需人工复核",
    },
    {
      ruleId: "review-mid",
      predicates: { score: "[40..80)", region: '"APAC", "EU"' },
      verdict: "人工抽检",
      severity: "warn",
      memo: "重点区域中风险抽检",
    },
    {
      ruleId: "allow-rest",
      predicates: {},
      verdict: "直接放行",
      severity: "ok",
      memo: "默认低风险策略",
    },
  ],
  subject: {
    caseId: "case-901",
    applicant: "周明远",
    channel: "支付网关",
    metrics: { score: 62, region: "APAC" },
  },
};

export const toDecisionTableData = (res: PolicyApiResponse): DecisionTableData => ({
  version: res.revision,
  hitPolicy: "F",
  inputs: res.fields.map((f) => ({ id: f.key, label: f.title, type: f.kind })),
  outputs: [{ id: "verdict", label: "风控动作" }],
  rules: res.rows.map((r) => ({
    id: r.ruleId,
    when: r.predicates,
    then: { verdict: { text: r.verdict, tone: r.severity } },
    note: r.memo,
  })),
  request: {
    id: res.subject.caseId,
    name: res.subject.applicant,
    source: res.subject.channel,
    values: res.subject.metrics,
  },
});
