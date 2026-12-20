import type { ComponentDoc } from "./registry.types";

export const DECISION_CARD_DOC: ComponentDoc = {
  slug: "decision-card",
  name: "Decision Card",
  category: "ai",
  registryName: "decision-card",
  createdAt: "2026-12-14",
  description:
    "在聊天输入框上方集中处理智能体提问：问题由使用者经 data 提供并可经 adapter 转换，支持按编号选择、对比预览、审批与自定义回答，作答经 onDecide 回传；当前问题、折叠与已作答集合均可受控，并内置加载 / 空 / 错误状态。",
  usage: `import { DecisionCard, type DecisionCardItem } from "@/components/ui/decision-card";

// 后端返回的原始审批工单
interface Ticket {
  ticketId: string;
  title: string;
  project: string;
}

const toItems = (tickets: Ticket[]): DecisionCardItem[] =>
  tickets.map((t) => ({ id: t.ticketId, kind: "approval", task: t.project, question: t.title }));

export function Review({ tickets, isLoading, error, refetch, submit }: {
  tickets?: Ticket[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  submit: (id: string, approved: boolean) => void;
}) {
  return (
    <DecisionCard
      data={tickets}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDecide={(id, answer) => submit(id, answer === "approve")}
      onLater={(id) => console.info("snoozed", id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "排队处理三个问题",
      description:
        "选择消息队列、比较仪表盘布局，再审批周报。点击 Later 可折叠卡片，草稿会保留；作答由 onDecide 交给使用者处理。",
      file: "decision-card/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动卡片内的加载骨架、空态与带重试的错误态。",
      file: "decision-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入审批工单接口",
      description:
        "data 直接传入后端工单，adapter 转换为 DecisionCardItem[]；labels 覆盖为中文文案。",
      file: "decision-card/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DecisionCardItem[] | TSource",
      defaultValue: "—",
      description:
        "按顺序提供 id、question、task 和 kind。decision 显示 options，pick 显示预览，approval 展示 facts 与审批按钮；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DecisionCardItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 DecisionCardItem[]；提供时 data 可以是任意结构。",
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
      type: "Partial<DecisionCardLabels>",
      defaultValue: "英文默认文案",
      description: "覆盖操作、计数、分页与状态文案。",
    },
    {
      name: "folded",
      type: "boolean",
      defaultValue: "—",
      description: "受控的折叠状态。",
    },
    {
      name: "defaultFolded",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始折叠状态。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前问题 ID。",
    },
    {
      name: "defaultActiveId",
      type: "string",
      defaultValue: "第一个未作答问题",
      description: "非受控的初始问题 ID。",
    },
    {
      name: "answered",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已作答问题 ID，已作答的问题不再展示。",
    },
    {
      name: "defaultAnswered",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已作答 ID。",
    },
    {
      name: "reveal",
      type: "number",
      defaultValue: "—",
      description: "改变数值时展开卡片并聚焦当前选项。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "onDecide",
      type: "(id: string, answer: DecisionAnswer) => void",
      defaultValue: "—",
      description:
        "返回 { option }、{ text }、approve 或 decline；未提供时只读展示问题，不渲染作答入口。",
    },
    {
      name: "onLater",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "用户点击 Later 或按 Escape 折叠卡片时回传当前问题 ID。",
    },
    {
      name: "onFoldedChange",
      type: "(folded: boolean) => void",
      defaultValue: "—",
      description: "折叠状态变化时触发。",
    },
    {
      name: "onActiveIdChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "翻页切换当前问题时触发。",
    },
    {
      name: "onAnsweredChange",
      type: "(ids: readonly string[]) => void",
      defaultValue: "—",
      description: "作答后回传新的已作答集合。",
    },
  ],
  accessibility: [
    "方向键和 Home、End 切换选项，数字键直接作答，最后一个编号进入文本框。",
    "Enter 提交，Escape 折叠并聚焦 Show。回答后自动聚焦下一项，最后一项由调用方将焦点移回输入框。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；作答与稍后处理经 sr-only output 播报剩余数量。",
  ],
};
