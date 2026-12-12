"use client";

/**
 * 示例：AgentHandoff 展示一篇发布文章在三位代理之间的接力——
 * 曲线连接 + 流动光点，交接卡区分「随交接传递」与「途中丢失」。
 */
import { AgentHandoff } from "@matt-ui/ui";
import type { AgentHandoffAgent, AgentHandoffGroup } from "@matt-ui/ui";
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { useState } from "react";

const AGENTS: AgentHandoffAgent[] = [
  {
    id: "researcher",
    name: "Researcher",
    model: "Opus 5.5",
    icon: <Claude.Color size={16} />,
    cost: 1.29,
    duration: 12.4,
    status: "working",
    tone: "amber",
    description: "找来源、抽取事实并决定叙事角度。",
    task: "Changelog v2",
  },
  {
    id: "writer",
    name: "Writer",
    model: "GPT-5",
    icon: <OpenAI size={16} />,
    cost: 0.57,
    duration: 8.1,
    status: "working",
    tone: "violet",
    description: "把简报写成团队语气的初稿。",
    task: "发布文章草稿",
  },
  {
    id: "reviewer",
    name: "Reviewer",
    model: "Gemini Pro",
    icon: <Gemini.Color size={16} />,
    cost: 0.3,
    status: "idle",
    tone: "sky",
    description: "逐条核对结论与来源后再交付。",
  },
];

const HANDOFFS: AgentHandoffGroup[] = [
  {
    id: "researcher-writer",
    from: "researcher",
    to: "writer",
    items: [
      { id: "brief", label: "发布简报", kind: "file", detail: "含 6 条核心结论" },
      { id: "sources", label: "4 份内部文档", kind: "source" },
      { id: "angle", label: "以迁移成本为叙事主线", kind: "decision" },
      { id: "claims", label: "2 条未经核实的说法", kind: "fact", lost: true },
    ],
  },
  {
    id: "writer-reviewer",
    from: "writer",
    to: "reviewer",
    items: [
      { id: "draft", label: "初稿 v1", kind: "file", detail: "1,240 字" },
      { id: "voice", label: "保持简洁、不用感叹号", kind: "note" },
      { id: "numbers", label: "转化率数据待复核", kind: "fact", lost: true },
    ],
  },
];

export default function AgentHandoffBasicDemo() {
  const [restored, setRestored] = useState<ReadonlySet<string>>(() => new Set());

  // 恢复操作只改变展示数据，让演示直接呈现“丢失项可单独取回”的行为。
  const handoffs = HANDOFFS.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.lost && restored.has(item.id) ? { ...item, lost: false } : item,
    ),
  }));

  return (
    <AgentHandoff
      className="max-w-5xl"
      agents={AGENTS}
      handoffs={handoffs}
      onRestore={(id) => setRestored((prev) => new Set(prev).add(id))}
      title="发布文章接力"
    />
  );
}
