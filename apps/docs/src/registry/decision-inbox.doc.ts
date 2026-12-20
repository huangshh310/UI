import type { ComponentDoc } from "./registry.types";

export const DECISION_INBOX_DOC: ComponentDoc = {
  slug: "decision-inbox",
  name: "Decision Inbox",
  description:
    "白卡列表承载等待拍板的决策：每项给出两个快捷答案，回答后被选答案原地变为绿色确认，整行折叠收起、计数递减，全部答完进入空态。决策由使用者经 data 提供并可经 adapter 转换，回答集合可受控，内置加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "decision-inbox",
  createdAt: "2026-12-12",
  usage: `import { useState } from "react";
import {
  DecisionInbox,
  type DecisionInboxAnswers,
  type DecisionInboxItem,
} from "@/components/ui/decision-inbox";

// 后端返回的原始请求结构
interface AgentRequest {
  requestId: string;
  prompt: string;
  requester: string;
  choices: { key: string; text: string }[];
}

const toItems = (rows: AgentRequest[]): DecisionInboxItem[] =>
  rows.map((row) => ({
    id: row.requestId,
    question: row.prompt,
    agent: row.requester,
    options: row.choices.map((c) => ({ id: c.key, label: c.text })),
  }));

export function Inbox({ requests, isLoading, error, refetch, answer, revoke }: {
  requests?: AgentRequest[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  answer: (id: string, optionId: string) => void;
  revoke: (id: string) => void;
}) {
  const [answers, setAnswers] = useState<DecisionInboxAnswers>({});
  return (
    <DecisionInbox
      data={requests}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      answers={answers}
      onAnswersChange={setAnswers}
      onDecide={answer}
      onUndo={revoke}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三条待答决策",
      description:
        "增长、续费、部署三类请求混合展示；点击答案后行内闪现绿色确认并可撤回，约一秒后折叠收起、计数递减，第三行支持自定义回答；回答集合受控，可一键重置。",
      file: "decision-inbox/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；计数行在各状态下保持可见。",
      file: "decision-inbox/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有请求结构",
      description:
        "data 直接传入后端请求，adapter 转换为 DecisionInboxItem[]；labels 覆盖为英文文案。",
      file: "decision-inbox/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DecisionInboxItem[] | TSource",
      defaultValue: "—",
      description:
        "决策事项数组，含 question、agent、ago、context、meta、options 与 allowCustom；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DecisionInboxItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 DecisionInboxItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      name: "labels",
      type: "Partial<DecisionInboxLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖计数、空态、撤回、自定义回答、读屏播报与状态文案。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.title",
      description: "面板可访问名称（不提供可视化标题）。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "计数行旁的说明。",
    },
    {
      name: "answers",
      type: "DecisionInboxAnswers",
      defaultValue: "—",
      description: "受控的回答集合（以决策 ID 为键，含 optionId、label、phase）；传入 {} 可重置。",
    },
    {
      name: "defaultAnswers",
      type: "DecisionInboxAnswers",
      defaultValue: "{}",
      description: "非受控的初始回答集合。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onAnswersChange",
      type: "(answers: DecisionInboxAnswers) => void",
      defaultValue: "—",
      description: "作答、阶段推进（确认 → 折叠 → 完成）与撤回时回传新的回答集合。",
    },
    {
      name: "onDecide",
      type: "(decisionId: string, optionId: string) => void",
      defaultValue: "—",
      description: "选择快捷答案时触发；未提供时不渲染答案按钮。",
    },
    {
      name: "onUndo",
      type: "(decisionId: string) => void",
      defaultValue: "—",
      description: "确认期间撤回选择时触发；未提供时不渲染撤回按钮。",
    },
    {
      name: "onCustomAnswer",
      type: "(decisionId: string, text: string) => void",
      defaultValue: "—",
      description: "提交自定义回答时触发；未提供时不渲染自定义回答入口。",
    },
  ],
  accessibility: [
    "根节点是带名称的 section；每条决策使用 article，选项组以问题文本作为可访问名称。",
    "选项是原生 button，可用 Tab 与 Enter/Space 操作；折叠中的行通过 aria-hidden 与 inert 退出可访问树。",
    "选择结果通过 polite live region 播报；撤回按钮使用明确文案而非仅有图标。",
    "等待计数以文本呈现，不只依赖颜色或图形；折叠动画遵循 prefers-reduced-motion。",
    "加载态标记 aria-busy，错误态以 role=alert 播报并可重试。",
  ],
};
