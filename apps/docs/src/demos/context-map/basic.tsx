"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { ContextMap, Menu, type ContextMapBlock, type ContextMapView } from "@matt-ui/ui";
import {
  ChevronDown,
  CodeXml,
  FilePenLine,
  FileText,
  FolderSearch,
  GitBranch,
  Globe,
  PanelTop,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";

const agents = [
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
type Agent = (typeof agents)[number];
const capacity = (agent: Agent) => `${agent.limit / 1000}k`;

function AgentMenu({ agent, select }: { agent: Agent; select: (value: string) => void }) {
  return (
    <Menu
      align="start"
      className="min-w-56"
      items={[
        {
          type: "radio-group",
          id: "context-agent",
          value: agent.id,
          onValueChange: select,
          items: agents.map((item) => ({
            id: item.id,
            radioValue: item.id,
            icon: item.icon,
            label: (
              <span className="inline-flex items-center gap-2">
                {item.name}
                <span className="text-xs text-muted-foreground">{item.model}</span>
              </span>
            ),
            shortcut: capacity(item),
          })),
        },
      ]}
      trigger={
        <button
          type="button"
          aria-label={`切换智能体：${agent.name} ${capacity(agent)}`}
          className="inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[13px] text-muted-foreground shadow-xs outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
        >
          {agent.icon}
          <span className="truncate">{agent.name}</span>
          <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
            {capacity(agent)}
          </span>
          <ChevronDown size={12} aria-hidden="true" />
        </button>
      }
    />
  );
}

const tools: ContextMapBlock["items"] = [
  { label: "代码仓库", icon: <GitBranch size={13} /> },
  { label: "终端", icon: <Terminal size={13} /> },
  { label: "搜索", icon: <FolderSearch size={13} /> },
  { label: "读取文件", icon: <FileText size={13} /> },
  { label: "编辑文件", icon: <FilePenLine size={13} /> },
  { label: "浏览器", icon: <Globe size={13} /> },
  { label: "运行测试", icon: <Play size={13} /> },
  { label: "页面预览", icon: <PanelTop size={13} /> },
];
const system: ContextMapBlock[] = [
  {
    id: "system",
    label: "系统提示",
    kind: "system",
    tokens: 6200,
    detail: "角色、工具约定与输出格式",
  },
  { id: "tools", label: "工具定义", kind: "tools", tokens: 14800, items: tools },
  { id: "memory", label: "项目记忆", kind: "memory", tokens: 9400, detail: "工作区约定与常用术语" },
];
const files: Record<string, ContextMapBlock[]> = {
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
const turns: Record<string, ContextMapBlock[]> = {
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

function session(agent: Agent, step: number) {
  const history = turns[agent.id]!;
  const chat: ContextMapBlock = {
    id: "chat",
    label: "对话",
    kind: "chat",
    tokens: Math.round(agent.limit * (0.06 + step * 0.031)),
    detail: `第 1 至 ${step + 1} 轮对话`,
  };
  const before = [...system, ...files[agent.id]!, chat, ...history.slice(0, step)];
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

function useSession(agent: Agent) {
  const last = turns[agent.id]!.length;
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<ContextMapView>("after");
  const compacting = step === last + 1;
  const complete = step > last + 1;
  useEffect(() => {
    if (complete || (!playing && !compacting)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !compacting) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      compacting ? (reduced ? 0 : 900) : 2800,
    );
    return () => window.clearTimeout(timer);
  }, [step, playing, compacting, complete]);
  const [snapshot, setSnapshot] = useState<number>();
  const data = session(agent, snapshot ?? Math.min(step, last));
  const blocks = compacting
    ? data.before.map((block) => ({
        ...block,
        compacting: block.kind === "chat" || block.kind === "result",
      }))
    : data.before;
  return {
    blocks,
    compacting,
    complete,
    view,
    setView,
    compaction: complete ? data : null,
    canAdd: step < last,
    add() {
      setPlaying(false);
      setStep(step + 1);
    },
    compact() {
      setSnapshot(step);
      setStep(last + 1);
    },
    reset() {
      setSnapshot(undefined);
      setStep(1);
      setView("after");
      setPlaying(true);
    },
  };
}

const control =
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 text-xs text-muted-foreground shadow-xs outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:shadow-none";

function AgentMap({ agent, select }: { agent: Agent; select: (id: string) => void }) {
  const demo = useSession(agent);
  return (
    <div className="flex w-full max-w-[680px] flex-col gap-3">
      <ContextMap
        limit={agent.limit}
        blocks={demo.blocks}
        agentSelector={<AgentMenu agent={agent} select={select} />}
        compaction={demo.compaction}
        view={demo.view}
        onViewChange={demo.setView}
      />
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {!demo.complete && (
          <>
            <button type="button" className={control} disabled={!demo.canAdd} onClick={demo.add}>
              添加一轮对话
            </button>
            <button
              type="button"
              className={control}
              disabled={demo.compacting}
              onClick={demo.compact}
            >
              {demo.compacting ? "正在压缩…" : "立即压缩"}
            </button>
          </>
        )}
        <button type="button" aria-label="重新播放" className={control} onClick={demo.reset}>
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function ContextMapBasicDemo() {
  const [id, select] = useState(agents[0]!.id);
  const agent = agents.find((item) => item.id === id)!;
  return <AgentMap key={id} agent={agent} select={select} />;
}
