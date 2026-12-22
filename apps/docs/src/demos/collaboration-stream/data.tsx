import type {
  CollaborationStreamData,
  StreamAgent,
  StreamAttachment,
  StreamMessage,
} from "@matt-ui/ui";
import { Blocks, FileText, Globe, PanelsTopLeft, Search } from "lucide-react";

export const DEMO_AGENTS: StreamAgent[] = [
  { id: "research", name: "研究员", model: "Gemini 3.8 Flash" },
  { id: "copy", name: "文案编辑", model: "Sonnet 5.5" },
  { id: "lead", name: "协调员", model: "Opus 5.5" },
  { id: "dev", name: "开发者", model: "GPT-5" },
];

export const DEMO_LOGOS = {
  Notion: <FileText />,
  Figma: <Blocks className="text-palette-purple" />,
  Stripe: <PanelsTopLeft className="text-info" />,
};

const PRICES = [
  ["Linear", "$10", "250 个工单"],
  ["Notion", "$12", "10 位访客"],
  ["Figma", "$15", "3 个协作文件"],
];

const PRICING_TABLE: StreamAttachment = {
  label: "pricing-table.csv",
  meta: "3 条记录 · 示例数据",
  preview: (
    <table className="w-full text-left text-xs tabular-nums">
      <thead>
        <tr>
          {["产品", "每席每月", "免费版限制"].map((name) => (
            <th key={name} className="p-2 font-medium">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {PRICES.map((row) => (
          <tr key={row[0]}>
            {row.map((value) => (
              <td key={value} className="border-0 border-t border-solid border-border p-2">
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

const PLANS_COPY: StreamAttachment = {
  label: "plans-copy.md",
  meta: "定价页文案",
  preview:
    "免费版\n成员数量不限，适合小组协作。\n\n专业版\n解锁完整版本历史和自动化任务。\n\n团队版\n共享项目、权限和账单。",
};

export const DEMO_CONVERSATION: StreamMessage[] = [
  {
    id: "brief",
    from: "you",
    to: "lead",
    kind: "ask",
    text: "请在周五前上线新的定价页，专业版和团队版按席位计费，保留免费版。",
    at: "14:02",
  },
  {
    id: "survey",
    from: "lead",
    to: "research",
    kind: "spawn",
    text: "调查 Linear、Notion 和 Figma 的单席价格，以及各自免费版的限制。",
  },
  {
    id: "draft",
    from: "lead",
    to: "copy",
    kind: "spawn",
    text: "为免费版、专业版和团队版各写一句介绍，尽量简短。",
  },
  {
    id: "report",
    from: "research",
    to: "lead",
    kind: "share",
    replyTo: "survey",
    at: "14:04",
    text: "每席每月，Linear $10，Notion $12，Figma $15。三家都有免费版。",
    attachments: [
      {
        label: "web_search ×6",
        kind: "tool",
        meta: "6 次检索",
        preview:
          "按席位计费 · 2026 年\n\nLinear、Notion、Figma 的价格和免费版限制已汇总至 pricing-table.csv。",
      },
      PRICING_TABLE,
    ],
    details: {
      facts: [
        { label: "模型", value: "Gemini 3.8 Flash" },
        { label: "词元", value: "41.2k" },
        { label: "费用", value: "$0.02" },
        { label: "耗时", value: "1 分 48 秒" },
      ],
      items: [
        {
          label: "web_search",
          detail: "检索了 6 次单席价格",
          icon: <Search className="text-success" />,
        },
        { label: "notion.com/pricing", detail: "Plus 每席 $12", icon: DEMO_LOGOS.Notion },
        { label: "figma.com/pricing", detail: "专业版每席 $15", icon: DEMO_LOGOS.Figma },
        {
          label: "linear.app/pricing",
          detail: "基础版每席 $10",
          icon: <Globe className="text-info" />,
        },
      ],
    },
  },
  {
    id: "limits",
    from: "copy",
    to: "research",
    kind: "ask",
    at: "14:04",
    replyTo: "draft",
    text: "有哪家限制免费版的席位数吗？我想在文案里强调我们不限制人数。",
  },
  {
    id: "research-reply",
    from: "research",
    to: "copy",
    kind: "reply",
    at: "14:05",
    replyTo: "limits",
    text: "三家都不限制席位数。Notion 限制访客数量，Linear 限制工单数量。",
  },
  {
    id: "copy-ready",
    from: "copy",
    to: "lead",
    kind: "share",
    at: "14:06",
    replyTo: "draft",
    text: "三个版本的文案已放进 Notion，免费版明确写了「成员数量不限」。",
    attachments: [PLANS_COPY],
  },
  { id: "implement", from: "lead", to: "dev", kind: "spawn", text: "实现三栏定价页。" },
  {
    id: "handoff",
    from: "lead",
    to: "dev",
    kind: "handoff",
    at: "14:06",
    text: "定价、文案和 Figma 设计稿都齐了，可以开始实现。",
    attachments: [
      { label: "src/billing/", preview: "pricing.tsx\nplan-card.tsx\ncompare-plans.tsx" },
      PLANS_COPY,
      PRICING_TABLE,
      {
        kind: "link",
        label: "定价页 / 桌面版",
        preview: (
          <div className="grid grid-cols-3 gap-2">
            {["免费版", "专业版", "团队版"].map((plan, i) => (
              <div key={plan} className="rounded-lg bg-muted p-3 text-center">
                {plan}
                <div className="mt-2 text-xl font-medium">{["$0", "$10", "$15"][i]}</div>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: "question",
    from: "dev",
    to: "you",
    kind: "question",
    replyTo: "brief",
    at: "14:11",
    text: "需求里写的是团队版每席 $12，报价表里是 $15。Stripe 里两个价格都可用，应该用哪个？",
  },
  {
    id: "review",
    from: "lead",
    to: "all",
    kind: "share",
    at: "14:12",
    text: "定价页已经可以预览。确认团队版价格后就能发布。",
    attachments: [
      {
        label: "PR #482",
        kind: "link",
        preview: "新增三个版本的定价卡片与方案对比表。\n等待确认团队版价格。",
      },
    ],
  },
];

export const STATIC_STREAM_DATA: CollaborationStreamData = {
  agents: DEMO_AGENTS.slice(0, 2),
  messages: DEMO_CONVERSATION.slice(0, 4),
};

export interface WorkflowLogPayload {
  workers: { key: string; displayName: string; engine?: string }[];
  records: {
    eventId: string;
    sender: string;
    receiver: string;
    type: StreamMessage["kind"];
    content: string;
    timestamp: string;
  }[];
}

export const WORKFLOW_LOG_PAYLOAD: WorkflowLogPayload = {
  workers: [
    { key: "planner", displayName: "Planner", engine: "Pro" },
    { key: "verifier", displayName: "Verifier", engine: "Flash" },
  ],
  records: [
    {
      eventId: "w-1",
      sender: "you",
      receiver: "planner",
      type: "ask",
      content: "Prepare release checklist for v2.4.",
      timestamp: "09:10",
    },
    {
      eventId: "w-2",
      sender: "planner",
      receiver: "verifier",
      type: "handoff",
      content: "Checklist drafted. Please verify migration scripts.",
      timestamp: "09:12",
    },
    {
      eventId: "w-3",
      sender: "verifier",
      receiver: "you",
      type: "question",
      content: "All checks passed. Ready to tag the release?",
      timestamp: "09:15",
    },
  ],
};

export const toCollaborationStreamData = (
  payload: WorkflowLogPayload,
): CollaborationStreamData => ({
  agents: payload.workers.map((worker) => ({
    id: worker.key,
    name: worker.displayName,
    model: worker.engine,
  })),
  messages: payload.records.map((record) => ({
    id: record.eventId,
    from: record.sender,
    to: record.receiver,
    kind: record.type,
    text: record.content,
    at: record.timestamp,
  })),
});
