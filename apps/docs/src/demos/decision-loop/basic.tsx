"use client";
import { DecisionLoop, type LoopEvent, type LoopRule, type LoopAction } from "@matt-ui/motion";
import { Folder, Grid3X3 } from "lucide-react";
import { IntercomLogo, StripeLogo, LinearLogo } from "@/demos/agent-mailroom/logos";
import { AgentGlyph } from "@/demos/agent-glyph";
const actions: LoopAction[] = [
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
const events: LoopEvent[] = [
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
const rules: LoopRule[] = [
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
export function DecisionLoopBasic() {
  return (
    <DecisionLoop
      events={events}
      actions={actions}
      rules={rules}
      model={{
        id: "router",
        name: "Ticket triage",
        logo: <AgentGlyph />,
        subtitle: "Claude Haiku 5.5",
        details: [{ label: "Version", value: "v3" }],
      }}
      review={{
        label: "Human review",
        logo: <Grid3X3 size={15} aria-hidden />,
        via: "Support team",
        count: 12,
      }}
    />
  );
}
