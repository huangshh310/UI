import type { HandoffAgent, HandoffRequestData } from "@matt-ui/motion";

export const HANDOFF_CORE_AGENTS: readonly HandoffAgent[] = [
  { id: "triage-bot", name: "分流助手", color: "var(--ui-palette-blue)" },
  { id: "billing-bot", name: "账单助手", color: "var(--ui-palette-cyan)" },
  { id: "verify-bot", name: "核验助手", color: "var(--ui-palette-purple)" },
  { id: "search-bot", name: "检索助手", color: "var(--ui-palette-teal)" },
];

export const HANDOFF_EXTENDED_AGENTS: readonly HandoffAgent[] = [
  ...HANDOFF_CORE_AGENTS,
  { id: "policy-bot", name: "策略助手", color: "var(--ui-palette-amber)" },
  { id: "summary-bot", name: "摘要助手", color: "var(--ui-palette-green)" },
];

export const HANDOFF_RELAY_QUEUE: readonly HandoffRequestData[] = [
  {
    customer: "林书远",
    topic: "账单咨询",
    agents: HANDOFF_CORE_AGENTS,
    waitSeconds: 192,
    channel: "邮件",
    channelKind: "email",
    ticket: "#2846",
  },
  {
    customer: "周予安",
    topic: "退款核验",
    agents: [
      { id: "triage-bot", name: "分流助手", color: "var(--ui-palette-blue)" },
      { id: "verify-bot", name: "核验助手", color: "var(--ui-palette-purple)" },
      { id: "search-bot", name: "检索助手", color: "var(--ui-palette-teal)" },
    ],
    waitSeconds: 108,
    channel: "在线会话",
    channelKind: "chat",
    ticket: "#2841",
  },
];

export const HANDOFF_STATIC_SAMPLE: HandoffRequestData = HANDOFF_RELAY_QUEUE[0]!;

export const HANDOFF_OVERFLOW_SAMPLE: HandoffRequestData = {
  customer: "沈知遥",
  topic: "账单咨询",
  agents: HANDOFF_EXTENDED_AGENTS,
  waitSeconds: 245,
  channel: "邮件",
  channelKind: "email",
  ticket: "#2853",
};
