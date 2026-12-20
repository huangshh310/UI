/**
 * DecisionLoop 示例数据。正式组件不内置任何事件数据，这里的数据只服务于展示站示例。
 */
import type { DecisionLoopData, LoopAction, LoopEvent, LoopRule } from "@matt-ui/motion";
import { Folder, Grid3X3 } from "lucide-react";
import { IntercomLogo, StripeLogo, LinearLogo } from "@/demos/agent-mailroom/logos";
import { AgentGlyph } from "@/demos/agent-glyph";
export const TRIAGE_ACTIONS: LoopAction[] = [
  {
    id: "refund",
    label: "Refund",
    via: "Stripe",
    count: 41,
    logo: <StripeLogo />,
  },
  {
    id: "reply",
    label: "Reply",
    via: "Help center",
    count: 128,
    logo: <Folder fill="currentColor" className="text-trail" size={15} />,
  },
  {
    id: "bug",
    label: "Bug report",
    via: "Linear",
    count: 17,
    logo: <LinearLogo />,
  },
];
const source = { name: "Intercom", logo: <IntercomLogo /> };
export const TRIAGE_EVENTS: LoopEvent[] = [
  {
    id: "billing",
    title: "Charged twice for my plan",
    source,
    text: "Two $38 charges landed this morning. Can you refund one?",
    fields: [
      { label: "Amount", value: "$38" },
      { label: "Plan", value: "Pro" },
      { label: "Refunds", value: 0 },
    ],
    decision: { choice: "refund", scores: { refund: 0.94, reply: 0.04, bug: 0.02 } },
    outcome: "right",
  },
  {
    id: "limit",
    title: "Refund my annual plan",
    source,
    text: "I switched plans last week. Can you reverse the charge?",
    fields: [{ label: "Amount", value: "$128" }],
    decision: { choice: "refund", scores: { refund: 0.98, reply: 0.02 } },
    outcome: "right",
  },
  {
    id: "access",
    title: "Login link expired",
    source,
    text: "My new sign-in link stopped working immediately.",
    decision: { choice: "bug", scores: { bug: 0.81, reply: 0.19 } },
    outcome: "wrong",
  },
  {
    id: "seats",
    title: "Invite a teammate",
    source,
    text: "Where can I add seats to my plan?",
    decision: { choice: "reply", scores: { reply: 0.96, bug: 0.04 } },
    outcome: "right",
  },
];
export const TRIAGE_RULES: LoopRule[] = [
  {
    id: "amount",
    code: "amount ≤ 50",
    why: "Larger refunds need review",
    test: (e) =>
      e.decision.choice !== "refund" || Number(String(e.fields?.[0]?.value).slice(1)) <= 50,
  },
  {
    id: "source",
    code: "refunds < 2",
    test: (e) => Number(e.fields?.find((f) => f.label === "Refunds")?.value ?? 0) < 2,
  },
];

export const TRIAGE_DATA: DecisionLoopData = {
  events: TRIAGE_EVENTS,
  actions: TRIAGE_ACTIONS,
  model: {
    id: "router",
    name: "Ticket triage",
    logo: <AgentGlyph />,
    subtitle: "Claude Haiku 5.5",
    details: [{ label: "Version", value: "v3" }],
  },
};

export const SUPPORT_REVIEW = {
  label: "Human review",
  logo: <Grid3X3 size={15} aria-hidden />,
  via: "Support team",
  count: 12,
};

/** 模拟分类服务返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface ClassifierApiResponse {
  classifier: { slug: string; title: string; version: string };
  routes: { route_id: string; name: string; handled: number }[];
  items: {
    ticket_id: string;
    subject: string;
    body: string;
    top: string;
    probs: Record<string, number>;
  }[];
}

export const CLASSIFIER_API_RESPONSE: ClassifierApiResponse = {
  classifier: { slug: "intent-v7", title: "Intent router", version: "v7" },
  routes: [
    { route_id: "faq", name: "Send FAQ", handled: 2410 },
    { route_id: "escalate", name: "Escalate", handled: 96 },
  ],
  items: [
    {
      ticket_id: "T-301",
      subject: "How do I export invoices?",
      body: "Need PDFs for the last quarter.",
      top: "faq",
      probs: { faq: 0.93, escalate: 0.07 },
    },
    {
      ticket_id: "T-302",
      subject: "Data looks wrong",
      body: "Revenue chart shows zero for March.",
      top: "escalate",
      probs: { escalate: 0.71, faq: 0.29 },
    },
  ],
};

export const toDecisionLoop = (response: ClassifierApiResponse): DecisionLoopData => ({
  model: {
    id: response.classifier.slug,
    name: response.classifier.title,
    subtitle: response.classifier.version,
  },
  actions: response.routes.map((route) => ({
    id: route.route_id,
    label: route.name,
    count: route.handled,
  })),
  events: response.items.map((item) => ({
    id: item.ticket_id,
    title: item.subject,
    text: item.body,
    decision: { choice: item.top, scores: item.probs },
  })),
});
