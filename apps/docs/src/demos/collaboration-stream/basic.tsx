"use client";

import {
  CollaborationStream,
  type StreamAgent,
  type StreamAttachment,
  type StreamMessage,
  type StreamSend,
} from "@matt-ui/ui";
import { Blocks, FileText, Globe, PanelsTopLeft, Search } from "lucide-react";
import { useEffect, useState } from "react";

const agents: StreamAgent[] = [
  { id: "research", name: "研究员", model: "Gemini 3.8 Flash" },
  { id: "copy", name: "文案编辑", model: "Sonnet 5.5" },
  { id: "lead", name: "协调员", model: "Opus 5.5" },
  { id: "dev", name: "开发者", model: "GPT-5" },
];
const logos = {
  Notion: <FileText />,
  Figma: <Blocks className="text-primary" />,
  Stripe: <PanelsTopLeft className="text-info" />,
};
const prices = [
  ["Linear", "$10", "250 个工单"],
  ["Notion", "$12", "10 位访客"],
  ["Figma", "$15", "3 个协作文件"],
];
const table: StreamAttachment = {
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
        {prices.map((row) => (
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
const notes: StreamAttachment = {
  label: "plans-copy.md",
  meta: "定价页文案",
  preview:
    "免费版\n成员数量不限，适合小组协作。\n\n专业版\n解锁完整版本历史和自动化任务。\n\n团队版\n共享项目、权限和账单。",
};
const conversation: StreamMessage[] = [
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
      table,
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
        { label: "notion.com/pricing", detail: "Plus 每席 $12", icon: logos.Notion },
        { label: "figma.com/pricing", detail: "专业版每席 $15", icon: logos.Figma },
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
    attachments: [notes],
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
      notes,
      table,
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

function usePlayback(stopped: boolean) {
  const [step, advance] = useState(5);

  const [paused, pause] = useState(false);
  const next = conversation[step];
  const [typing, write] = useState(false);
  useEffect(() => {
    if (!next || paused || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = window.setTimeout(
      () => {
        if (!typing && next.kind !== "spawn") {
          write(true);
          return;
        }
        write(false);
        advance(step + 1);
      },
      typing ? 1600 : 3600,
    );
    return () => window.clearTimeout(timer);
  }, [next, step, typing, stopped, paused]);

  return { step, advance, typing, write, next, pause };
}
function useRun() {
  const [sent, append] = useState<StreamMessage[]>([]);
  const { step, advance, typing, write, next, pause } = usePlayback(!!sent.length);
  function send({ text, to, replyTo }: StreamSend) {
    const at = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    append((previous) => [
      ...previous,
      ...to.map((recipient) => ({
        id: `sent-${previous.length}-${recipient}`,
        from: "you",
        to: recipient,
        kind: "reply" as const,
        text,
        replyTo,
        at,
      })),
    ]);
    write(false);
  }
  const messages = conversation.slice(0, step);
  if (next && typing) messages.push({ ...next, typing: true, text: "" });
  return {
    messages: messages.concat(sent),
    send,
    pause,
    finish: () => {
      advance(conversation.length);
      write(false);
    },
    done: !next,
  };
}
export function CollaborationStreamBasic() {
  const run = useRun();
  return (
    <div
      className="w-full max-w-[756px] min-w-0"
      onFocus={() => run.pause(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) run.pause(false);
      }}
    >
      <CollaborationStream
        agents={agents}
        messages={run.messages}
        maxHeight={500}
        live
        task="定价页改版"
        logos={logos}
        onSend={run.send}
      />
      {!run.done && (
        <div className="mt-2 text-right">
          <button
            type="button"
            className="cursor-pointer rounded-md text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            onClick={run.finish}
          >
            查看完整对话
          </button>
        </div>
      )}
    </div>
  );
}
