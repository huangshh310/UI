/**
 * AgentConsensus 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AGENT_CONSENSUS_DOC: ComponentDoc = {
  slug: "agent-consensus",
  name: "Agent Consensus",
  description:
    "查看多个智能体对同一问题的投票、改票、共识方案和异议理由。数据由使用者提供并可经 adapter 转换；支持色板与文案覆盖、候选方案点击回调以及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-consensus",
  usage: `import { AgentConsensus, type AgentConsensusData } from "@/components/ui/agent-consensus";

interface PollResponse {
  round: number;
  reviewers: { id: string; name: string }[];
  choices: { id: string; label: string }[];
  ballots: { reviewerId: string; choiceId?: string; reason?: string }[];
}

const toConsensus = (res: PollResponse): AgentConsensusData => ({
  round: res.round,
  agents: res.reviewers,
  options: res.choices,
  votes: res.ballots.map((b) => ({ agent: b.reviewerId, option: b.choiceId, reason: b.reason })),
});

export function ReviewConsensus({ poll, isLoading, error, refetch, onChoose }: {
  poll?: PollResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onChoose: (optionId: string) => void;
}) {
  return (
    <AgentConsensus
      question="如何部署？"
      data={poll}
      adapter={toConsensus}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOptionSelect={(option) => onChoose(option.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多轮投票与异议",
      description: "第一轮得票为 2:2:1。运维和成本助手依次改票，安全助手保留异议。示例自动循环。",
      file: "agent-consensus/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动投票区域的加载骨架、空态与带重试的错误态，标题与问题在各状态下保持可见。",
      file: "agent-consensus/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入评审投票接口",
      description:
        "data 直接传入后端评审响应，adapter 转换为 AgentConsensusData；同时演示 onOptionSelect 与英文 labels。",
      file: "agent-consensus/adapter.tsx",
      directory: false,
    },
    {
      slug: "quorum",
      name: "自定义共识门槛",
      description: "要求超过 75% 的智能体赞同。四人中有三人赞同，恰好达到门槛，仍未达成共识。",
      file: "agent-consensus/quorum.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentConsensusData | TSource",
      defaultValue: "—",
      description:
        "共识数据，包含 agents、options、votes 与可选 round；缺省或成员 / 方案为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentConsensusData",
      defaultValue: "—",
      description: "将业务投票结构转换为 AgentConsensusData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "quorum",
      type: "number",
      defaultValue: "0.5",
      description: "得票最多且不并列的方案，票数占全部智能体的比例严格超过该值时达成共识。",
    },
    { name: "question", type: "ReactNode", defaultValue: "—", description: "智能体讨论的问题。" },
    { name: "title", type: "ReactNode", defaultValue: '"共识"', description: "卡片标题。" },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置五色色板",
      description: "智能体未指定 color 时循环使用的 CSS 颜色。",
    },
    {
      name: "formatValue",
      type: "(count: number) => string",
      defaultValue: "运行环境数字格式",
      description: "覆盖票数与比例计数格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentConsensusLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖列表名称、共识标签、异议前缀、状态文案及加载 / 空 / 错误文案。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根容器附加样式。" },
    {
      name: "onOptionSelect",
      type: "(option: ConsensusOption) => void",
      defaultValue: "—",
      description: "点击候选方案卡片时触发；未提供时保持只读不渲染按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发；未提供时不渲染重试按钮。",
    },
  ],
  accessibility: [
    "未传 onOptionSelect 时保持只读，不占用 Tab 焦点；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "投票进度和共识变化自动播报。宽度小于 540px 时隐藏连线，在每行显示选择。",
    "开启减弱动态效果后关闭连线动画，示例停在最终结果。",
  ],
};
