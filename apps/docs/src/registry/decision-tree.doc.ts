import type { ComponentDoc } from "./registry.types";

export const DECISION_TREE_DOC: ComponentDoc = {
  slug: "decision-tree",
  name: "Decision Tree",
  category: "ai",
  registryName: "decision-tree",
  createdAt: "2026-12-14",
  description:
    "在选项旁比较决策后果、查看风险注释并选择后续子分支或发送自定义指令。决策队列由使用者提供并可经 adapter 转换，支持受控当前项与加载 / 空 / 错误状态。",
  usage: `import { useState } from "react";
import {
  DecisionTree,
  type DecisionTreeItem,
} from "@/components/ui/decision-tree";

interface ApprovalQueueResponse {
  tickets: { id: string; bot: string; prompt: string; choices: string[] }[];
}

const toDecisions = (res: ApprovalQueueResponse): DecisionTreeItem[] =>
  res.tickets.map((t) => ({
    id: t.id,
    agent: t.bot,
    question: t.prompt,
    options: t.choices.map((label) => ({ label })),
  }));

export function ApprovalPanel({
  response,
  isLoading,
  error,
  refetch,
  submitDecision,
}: {
  response?: ApprovalQueueResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  submitDecision: (id: string, choice: unknown) => Promise<string | void>;
}) {
  const [activeId, setActiveId] = useState<string>();
  return (
    <DecisionTree
      title="待决策项"
      data={response}
      adapter={toDecisions}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      activeId={activeId}
      onActiveIdChange={setActiveId}
      onChoose={(decision, choice) => submitDecision(decision.id, choice)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "处理故障回滚、续约与重复订阅",
      description: "在选项旁比较决策后果，查看标记说明，选择后续分支或发送自定义指令。",
      file: "decision-tree/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动决策区域的加载骨架、空态与带重试的错误态；顶部标题栏在各状态下保持可见。",
      file: "decision-tree/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有审批队列接口",
      description:
        "data 直接传入后端审批队列结构，经 adapter 转换为 DecisionTreeItem[]，并演示 labels 覆盖全部内部文案。",
      file: "decision-tree/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly DecisionTreeItem[] | TSource",
      defaultValue: "—",
      description: "待处理决策列表或自有接口原始数据；缺省或空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly DecisionTreeItem[]",
      defaultValue: "—",
      description: "将自有审批或决策队列结构转换为 DecisionTreeItem[]。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有待处理项为 success，空数据为 empty。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶部标题内容。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前展示决策 id。",
    },
    {
      name: "defaultActiveId",
      type: "string",
      defaultValue: "队列首项",
      description: "非受控模式的初始决策 id。",
    },
    {
      name: "allowOther",
      type: "boolean",
      defaultValue: "true",
      description: "是否允许输入自定义指令（仅在提供 onChoose 时渲染该入口）。",
    },
    {
      name: "labels",
      type: "Partial<DecisionTreeLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、风险标签、推荐徽章、快捷键提示、自定义指令与数据状态文案。",
    },
    {
      name: "ref",
      type: "Ref<DecisionTreeHandle>",
      defaultValue: "—",
      description: "命令式句柄：支持 hover、choose、setOther、send、next、previous 和 peek。",
    },
    {
      name: "onChoose",
      type: "(decision: DecisionTreeItem, choice: TreeDecisionChoice) => Promise<string | void> | string | void",
      defaultValue: "—",
      description: "选择叶子分支或发送自定义指令时触发；未提供时不提交也不渲染自定义指令入口。",
    },
    {
      name: "onActiveIdChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "翻页切换当前决策项时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "数字键选择分支，F 依次查看标记，左右方向键或 J/K 翻页。",
    "Enter 发送，Shift + Enter 换行，Esc 关闭说明、输入框或返回上一层选项。",
    "卡片通过 aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
