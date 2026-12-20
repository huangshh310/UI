/**
 * DecisionCard 示例数据。正式组件不内置任何问题，这里的数据只服务于展示站示例。
 */
import type { DecisionCardItem } from "@matt-ui/ui";

export const PENDING_DECISIONS: DecisionCardItem[] = [
  {
    id: "queue",
    task: "Ingest pipeline",
    question: "Which queue should the ingest service use?",
    options: [
      {
        id: "kafka",
        title: "Kafka",
        summary: "Replay a day of events after a failed deploy",
        recommended: true,
      },
      { id: "sqs", title: "SQS", summary: "Fully managed, with no event replay" },
      {
        id: "pg",
        title: "Postgres queue",
        summary: "Use the existing database, with less capacity for bursts",
      },
      {
        id: "nats",
        title: "NATS JetStream",
        summary: "Lightweight replay, with a smaller community",
      },
    ],
  },
  {
    id: "dashboard",
    task: "Client dashboard",
    question: "Which empty state for the dashboard?",
    kind: "pick",
    options: [
      {
        id: "image",
        title: "Illustration",
        blocks: [
          [40, 18, 20, 26],
          [28, 54, 44, 5],
          [34, 64, 32, 4, 0.07],
          [42, 76, 16, 9, 0.45],
        ],
      },
      {
        id: "steps",
        title: "Setup checklist",
        recommended: true,
        blocks: [
          [10, 14, 38, 6],
          [10, 27, 80, 4, 0.08],
          [10, 27, 28, 4, 0.45],
          [10, 43, 6, 9, 0.45],
          [22, 45, 46, 5],
          [10, 60, 6, 9, 0.08],
          [22, 62, 38, 5, 0.08],
          [10, 77, 6, 9, 0.08],
          [22, 79, 32, 5, 0.08],
        ],
      },
      {
        id: "data",
        title: "Sample data",
        blocks: [
          [28, 14, 44, 15, 0.45],
          ...[28, 40, 20, 52, 36, 60].map((height, i) => [
            12 + i * 13,
            85 - height,
            8,
            height,
            0.08,
          ]),
        ],
      },
    ],
  },
  {
    id: "weekly",
    kind: "approval",
    task: "Weekly update",
    question: "Send the weekly update to Northwind?",
    facts: [
      { label: "To", value: "Dana Reyes, Northwind" },
      { label: "Subject", value: "Week 45: ingest is live, dashboard in review" },
      {
        label: "Body",
        value:
          "Ingest is running on staging. All events from Tuesday’s traffic spike were processed.",
      },
    ],
  },
];

/** 后端返回的原始审批工单结构，用于 adapter 示例 */
export interface ApprovalTicket {
  ticketId: string;
  title: string;
  project: string;
  fields: Record<string, string>;
}

export const APPROVAL_TICKETS: ApprovalTicket[] = [
  {
    ticketId: "REL-204",
    title: "Promote build 7.3.1 to production?",
    project: "Release train",
    fields: { Build: "7.3.1-rc2", Window: "Today 18:00–18:30", Owner: "Mina Park" },
  },
  {
    ticketId: "SEC-88",
    title: "Rotate the payment gateway API key?",
    project: "Security",
    fields: { Service: "payments-gateway", Expires: "in 3 days" },
  },
];

export const toDecisionItems = (tickets: ApprovalTicket[]): DecisionCardItem[] =>
  tickets.map((ticket) => ({
    id: ticket.ticketId,
    kind: "approval",
    task: ticket.project,
    question: ticket.title,
    facts: Object.entries(ticket.fields).map(([label, value]) => ({ label, value })),
  }));
