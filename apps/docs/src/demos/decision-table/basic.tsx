"use client";

/* oxlint-disable unicorn/no-thenable -- DMN 规则的公开字段名固定为 then */
/**
 * 示例：退款审批决策表。点击 Recent 人脸切换历史请求，点击规则行查看逐项条件明细。
 */
import {
  DecisionTable,
  type DecisionInput,
  type DecisionOutput,
  type DecisionRequest,
  type DecisionRule,
} from "@matt-ui/ui";
import {
  GmailLogo,
  IntercomLogo,
  LinearLogo,
  SlackLogo,
  StripeLogo,
} from "@/demos/agent-mailroom/logos";
import { useState } from "react";

const icons = {
  refunds: <SlackLogo />,
  refund: <StripeLogo />,
  reply: <GmailLogo />,
  ticket: <LinearLogo />,
};

const inputs: DecisionInput[] = [
  { id: "amount", label: "Amount", type: "number", format: (value) => `$${value}`, width: 1 },
  { id: "tier", label: "Tier", type: "string", width: 1.35 },
  { id: "reason", label: "Reason", type: "string", width: 1.35 },
  { id: "days", label: "Days", type: "number", format: (value) => `${value} days`, width: 0.8 },
];

const outputs: DecisionOutput[] = [
  { id: "decision", label: "Decision", width: 1 },
  { id: "next", label: "Next step", width: 1.15 },
];

const rules: DecisionRule[] = [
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

const requests: DecisionRequest[] = [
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

const agent = { id: "refund-agent", name: "Refund agent" };

export const DecisionTableBasic = () => {
  const [request, setRequest] = useState<DecisionRequest>(requests[0]!);
  const pick = (id: string) => {
    const next = requests.find((item) => item.id === id);
    if (next) setRequest(next);
  };
  return (
    <div className="mx-auto w-full max-w-[756px]">
      <DecisionTable
        name="Refund approval"
        version="v3"
        hitPolicy="F"
        agent={agent}
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        request={request}
        history={requests}
        onPick={pick}
        pace={420}
      />
    </div>
  );
};
