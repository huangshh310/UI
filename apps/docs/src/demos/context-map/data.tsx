import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { ContextMapBlock, ContextMapData } from "@matt-ui/ui";
import {
  CodeXml,
  FilePenLine,
  FileText,
  FolderSearch,
  GitBranch,
  Globe,
  PanelTop,
  Play,
  Terminal,
} from "lucide-react";

export const MAP_AGENTS = [
  {
    id: "checkout",
    name: "结账修复",
    model: "Opus 5.5",
    icon: <Claude.Color size={14} />,
    limit: 200_000,
  },
  {
    id: "scout",
    name: "代码检索",
    model: "Gemini Pro",
    icon: <Gemini.Color size={14} />,
    limit: 500_000,
  },
  { id: "support", name: "客户支持", model: "GPT-5", icon: <OpenAI size={14} />, limit: 128_000 },
];

export type MapAgent = (typeof MAP_AGENTS)[number];

const TOOLS: ContextMapBlock["items"] = [
  { label: "代码仓库", icon: <GitBranch size={13} /> },
  { label: "终端", icon: <Terminal size={13} /> },
  { label: "搜索", icon: <FolderSearch size={13} /> },
  { label: "读取文件", icon: <FileText size={13} /> },
  { label: "编辑文件", icon: <FilePenLine size={13} /> },
  { label: "浏览器", icon: <Globe size={13} /> },
  { label: "运行测试", icon: <Play size={13} /> },
  { label: "页面预览", icon: <PanelTop size={13} /> },
];

const SYSTEM_BLOCKS: ContextMapBlock[] = [
  {
    id: "system",
    label: "系统提示",
    kind: "system",
    tokens: 6200,
    detail: "角色、工具约定与输出格式",
  },
  { id: "tools", label: "工具定义", kind: "tools", tokens: 14800, items: TOOLS },
  { id: "memory", label: "项目记忆", kind: "memory", tokens: 9400, detail: "工作区约定与常用术语" },
];

const AGENT_FILES: Record<string, ContextMapBlock[]> = {
  checkout: [
    {
      id: "spec",
      label: "checkout.spec.ts",
      kind: "file",
      tokens: 8200,
      detail: "结账流程集成测试",
    },
    {
      id: "payment",
      label: "payment.ts",
      kind: "file",
      tokens: 17600,
      detail: "支付接口与错误处理",
    },
  ],
  scout: [
    {
      id: "core",
      label: "src/core",
      kind: "file",
      tokens: 126000,
      children: [
        { id: "router", kind: "file", label: "router.ts", tokens: 58000 },
        { id: "cache", kind: "file", label: "cache.ts", tokens: 68000 },
      ],
    },
    { id: "index", label: "索引快照", kind: "file", tokens: 42000 },
  ],
  support: [
    { id: "policy", label: "退款政策", kind: "file", tokens: 6900 },
    { id: "orders", label: "订单记录", kind: "file", tokens: 9800 },
  ],
};

export const AGENT_TURNS: Record<string, ContextMapBlock[]> = {
  checkout: [
    {
      id: "test",
      label: "测试运行 · 20 次",
      kind: "result",
      tokens: 22400,
      detail: "3 个用例失败，均涉及重复扣款",
    },
    { id: "api", label: "gateway.ts", icon: <CodeXml size={12} />, kind: "file", tokens: 11800 },
    { id: "search", label: "搜索结果", kind: "result", tokens: 15600 },
    { id: "receipt", label: "receipt.tsx", kind: "file", tokens: 23800 },
    { id: "retry", label: "测试复跑", kind: "result", tokens: 21200 },
  ],
  scout: [
    { id: "matches", label: "调用位置", kind: "result", tokens: 74000 },
    { id: "types", label: "types.ts", kind: "file", tokens: 84000 },
    { id: "search", label: "引用搜索", kind: "result", tokens: 63000 },
  ],
  support: [
    { id: "ticket", label: "历史工单", kind: "result", tokens: 9300 },
    { id: "invoice", label: "发票记录", kind: "file", tokens: 10600 },
    { id: "search", label: "物流信息", kind: "result", tokens: 7900 },
  ],
};

export function buildAgentSession(agent: MapAgent, step: number) {
  const history = AGENT_TURNS[agent.id]!;
  const chat: ContextMapBlock = {
    id: "chat",
    label: "对话",
    kind: "chat",
    tokens: Math.round(agent.limit * (0.06 + step * 0.031)),
    detail: `第 1 至 ${step + 1} 轮对话`,
  };
  const before = [...SYSTEM_BLOCKS, ...AGENT_FILES[agent.id]!, chat, ...history.slice(0, step)];
  const kept = before.filter((block) => block.kind !== "chat" && block.kind !== "result");
  const summarized = before.filter((block) => !kept.includes(block) && block.id !== "search");
  const summary: ContextMapBlock = {
    id: "summary",
    label: "早期对话摘要",
    kind: "summary",
    tokens: Math.round(summarized.reduce((sum, b) => sum + b.tokens, 0) / 10),
    detail: `已汇总 ${summarized.length} 项对话与工具输出`,
  };
  const after = [
    ...kept,
    summary,
    { ...chat, id: "recent", tokens: Math.round(agent.limit * 0.048), detail: "最近一轮对话" },
  ];
  return { before, after, summarized: summarized.map((b) => b.id) };
}

export const SNAPSHOT_MAP_DATA: ContextMapData = {
  limit: 200_000,
  model: "Opus 5.5",
  blocks: buildAgentSession(MAP_AGENTS[0]!, 3).before,
};

export interface WindowBudgetSnapshot {
  engine: string;
  capacityTokens: number;
  segments: {
    key: string;
    name: string;
    category: ContextMapBlock["kind"];
    tokens: number;
    note?: string;
  }[];
}

export const WINDOW_BUDGET_SNAPSHOT: WindowBudgetSnapshot = {
  engine: "Atlas 5.2",
  capacityTokens: 200_000,
  segments: [
    { key: "sys", name: "System instructions", category: "system", tokens: 12_000 },
    { key: "tools", name: "Tool schemas", category: "tools", tokens: 18_500 },
    { key: "docs", name: "Repository files", category: "file", tokens: 62_000 },
    { key: "chat", name: "Conversation turns", category: "chat", tokens: 34_000 },
    { key: "summary", name: "Compacted history", category: "summary", tokens: 9_500 },
  ],
};

export const toContextMapData = (res: WindowBudgetSnapshot): ContextMapData => ({
  limit: res.capacityTokens,
  model: res.engine,
  blocks: res.segments.map((s) => ({
    id: s.key,
    label: s.name,
    kind: s.category,
    tokens: s.tokens,
    detail: s.note,
  })),
});
